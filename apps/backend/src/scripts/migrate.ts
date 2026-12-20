// Applies prisma/migrations without the Prisma CLI (~250 MB with its engines): in production,
// and on every `bun run dev` start. Same bookkeeping as `prisma migrate deploy`: the
// _prisma_migrations table, its checksums and its advisory lock, so the two can be used on the
// same database. New migrations are still made with `prisma migrate dev` (bun run db:migrate).
import { createHash, randomUUID } from "node:crypto"
import { readdir } from "node:fs/promises"
import { join } from "node:path"

import { SQL } from "bun"

// In the bundle this file is dist/scripts/migrate.js, next to ../../prisma/migrations.
const dir =
  process.env.MIGRATIONS_DIR ?? join(import.meta.dir, "../../prisma/migrations")
// Prisma's own lock id: a `prisma migrate` running at the same time waits for us, and we for it.
const LOCK_ID = 72707369

// Works through a transaction pooler too (Supabase on port 6543, PgBouncer), where each
// transaction may get another server connection: no named prepared statements, and the lock is
// taken per transaction, so it can't stay held on a pooled connection after we exit.
const sql = new SQL({ url: process.env.DATABASE_URL ?? "", prepare: false })

try {
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(${LOCK_ID})`
    await tx`
    CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
      "id"                  VARCHAR(36) PRIMARY KEY NOT NULL,
      "checksum"            VARCHAR(64) NOT NULL,
      "finished_at"         TIMESTAMPTZ,
      "migration_name"      VARCHAR(255) NOT NULL,
      "logs"                TEXT,
      "rolled_back_at"      TIMESTAMPTZ,
      "started_at"          TIMESTAMPTZ NOT NULL DEFAULT now(),
      "applied_steps_count" INTEGER NOT NULL DEFAULT 0
    )`
  })

  const rows: { migration_name: string; finished_at: Date | null }[] =
    await sql`SELECT migration_name, finished_at FROM "_prisma_migrations" WHERE rolled_back_at IS NULL`

  // Like Prisma: after a failed migration, stop until someone fixes the database by hand.
  const failed = rows.find((r) => r.finished_at === null)
  if (failed)
    throw new Error(
      `Migration ${failed.migration_name} failed earlier; fix the database, then mark it rolled back.`
    )

  const applied = new Set(rows.map((r) => r.migration_name))
  const names = (await readdir(dir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  const pending = names.filter((name) => !applied.has(name))

  let count = 0
  for (const name of pending) {
    const script = await Bun.file(join(dir, name, "migration.sql")).text()
    const checksum = createHash("sha256").update(script).digest("hex")

    // One transaction per migration, with its record: a failing one leaves nothing behind, so
    // the next start retries it.
    const ran = await sql
      .begin(async (tx) => {
        await tx`SELECT pg_advisory_xact_lock(${LOCK_ID})`
        // Another instance may have applied it while we waited for the lock.
        const [done] =
          await tx`SELECT 1 FROM "_prisma_migrations" WHERE migration_name = ${name} AND rolled_back_at IS NULL`
        if (done) return false
        await tx.unsafe(script)
        await tx`INSERT INTO "_prisma_migrations" (id, checksum, migration_name, finished_at, applied_steps_count) VALUES (${randomUUID()}, ${checksum}, ${name}, now(), 1)`
        return true
      })
      .catch((error: unknown) => {
        throw new Error(`Migration ${name} failed: ${error}`)
      })

    if (ran) {
      count++
      console.log(`[migrate] applied ${name}`)
    }
  }

  console.log(
    count
      ? `[migrate] ${count} migration(s) applied`
      : "[migrate] database is up to date"
  )
} catch (error) {
  console.error(`[migrate] ${error instanceof Error ? error.message : error}`)
  process.exitCode = 1
} finally {
  await sql.close()
}

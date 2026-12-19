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

const sql = new SQL(process.env.DATABASE_URL ?? "")

try {
  await sql`SELECT pg_advisory_lock(${LOCK_ID})`
  await sql`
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

  for (const name of pending) {
    const script = await Bun.file(join(dir, name, "migration.sql")).text()
    const id = randomUUID()
    const checksum = createHash("sha256").update(script).digest("hex")
    await sql`INSERT INTO "_prisma_migrations" (id, checksum, migration_name) VALUES (${id}, ${checksum}, ${name})`

    try {
      // One transaction per migration: a failing one leaves no half-applied schema.
      await sql.begin((tx) => tx.unsafe(script))
    } catch (error) {
      await sql`UPDATE "_prisma_migrations" SET logs = ${String(error)} WHERE id = ${id}`
      throw new Error(`Migration ${name} failed: ${error}`)
    }

    await sql`UPDATE "_prisma_migrations" SET finished_at = now(), applied_steps_count = 1 WHERE id = ${id}`
    console.log(`[migrate] applied ${name}`)
  }

  console.log(
    pending.length
      ? `[migrate] ${pending.length} migration(s) applied`
      : "[migrate] database is up to date"
  )
} catch (error) {
  console.error(`[migrate] ${error instanceof Error ? error.message : error}`)
  process.exitCode = 1
} finally {
  await sql.close()
}

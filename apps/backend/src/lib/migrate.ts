/// <reference types="bun-types" />
// For the apps that typecheck the backend through its App type: they have no Bun types of their own.
import { createHash, randomUUID } from "node:crypto"
import { readdir } from "node:fs/promises"
import { join } from "node:path"

import { SQL } from "bun"

// Run from apps/backend (dev) or /app/backend (the image): both hold prisma/migrations.
const dir =
  process.env.MIGRATIONS_DIR ?? join(process.cwd(), "prisma/migrations")
// Prisma's own lock id: a `prisma migrate` running at the same time waits for us, and we for it.
const LOCK_ID = 72707369

const migrationNames = async () =>
  (await readdir(dir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

const migrationSql = (name: string) =>
  Bun.file(join(dir, name, "migration.sql")).text()

const TABLE_CHANGE =
  /CREATE TABLE (?:IF NOT EXISTS )?"([^"]+)"|DROP TABLE (?:IF EXISTS )?"([^"]+)"|ALTER TABLE (?:IF EXISTS )?"([^"]+)" RENAME TO "([^"]+)"/g

/** Vendra's tables: the ones prisma/migrations create, minus those they drop or rename. */
export async function migrationTables() {
  const tables = new Set<string>()
  for (const name of await migrationNames())
    for (const [, created, dropped, from, to] of (
      await migrationSql(name)
    ).matchAll(TABLE_CHANGE)) {
      if (created) tables.add(created)
      if (dropped) tables.delete(dropped)
      if (from && to) {
        tables.delete(from)
        tables.add(to)
      }
    }
  return [...tables]
}

const CREATED =
  /CREATE TABLE (?:IF NOT EXISTS )?"([^"]+)"|CREATE TYPE "([^"]+)"/g

/**
 * Tables and types that the migrations the database at `sql` hasn't recorded would create, but
 * that it holds already: what a setup that stopped part way leaves behind. Migrating would trip
 * over them, so such a database must be cleared first. Empty when there are none.
 */
export async function strayObjects(sql: SQL) {
  const [{ tracked }] =
    await sql`SELECT to_regclass('public._prisma_migrations') IS NOT NULL AS tracked`
  const applied = new Set<string>(
    tracked
      ? (
          await sql`SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`
        ).map((row: { migration_name: string }) => row.migration_name)
      : []
  )
  const names = new Set<string>()
  for (const name of await migrationNames())
    if (!applied.has(name))
      for (const [, table, type] of (await migrationSql(name)).matchAll(
        CREATED
      ))
        names.add((table ?? type)!)
  if (!names.size) return []
  const found: { name: string }[] = await sql`
    SELECT c.relname AS name FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relname IN ${sql([...names])}
    UNION
    SELECT t.typname FROM pg_type t
      JOIN pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public' AND t.typname IN ${sql([...names])}`
  return found.map((row) => row.name).sort()
}

/**
 * Applies prisma/migrations to the database at `url` without the Prisma CLI. Same bookkeeping
 * as `prisma migrate deploy`: the _prisma_migrations table, its checksums and its advisory lock.
 * Returns how many it applied; throws on a failed one.
 */
export async function migrate(
  url: string,
  log: (line: string) => void = () => {}
) {
  // Works through a transaction pooler too (Supabase on port 6543, PgBouncer), where each
  // transaction may get another server connection: no named prepared statements, and the lock
  // is taken per transaction, so it can't stay held on a pooled connection after we exit.
  const sql = new SQL({ url, prepare: false })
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
    const names = await migrationNames()
    const pending = names.filter((name) => !applied.has(name))

    let count = 0
    for (const name of pending) {
      const script = await migrationSql(name)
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
        log(`applied ${name}`)
      }
    }

    return count
  } finally {
    await sql.close()
  }
}

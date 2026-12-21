/// <reference types="bun-types" />
// For the apps that typecheck the backend through its App type: they have no Bun types of their own.
import { SQL } from "bun"

import { JobCancelled, type JobContext } from "./jobs"
import { migrate, migrationTables } from "./migrate"

// Options Prisma reads from a database URL but Bun's Postgres client doesn't know.
const PRISMA_ONLY = [
  "schema",
  "pgbouncer",
  "connection_limit",
  "pool_timeout",
  "statement_cache_size",
  "socket_timeout",
  "sslaccept",
]

/** The URL without Prisma-only options. */
function libpqUrl(raw: string) {
  const url = new URL(raw)
  for (const key of PRISMA_ONLY) url.searchParams.delete(key)
  return url.toString()
}

/** A client for an owner-entered URL: no prepared statements (works through transaction
 * poolers), and a quick timeout. */
export const connect = (raw: string) =>
  new SQL({ url: libpqUrl(raw), prepare: false, connectionTimeout: 10 })

/** Has the database at `sql` a Vendra shop with data in it? Tables without rows don't count. */
export async function holdsShop(sql: SQL) {
  const [row] =
    await sql`SELECT to_regclass('public.user') IS NOT NULL AS vendra`
  if (!row.vendra) return false
  const [users] = await sql`SELECT count(*)::int AS n FROM "user"`
  return users.n > 0
}

/** Parents before children, so every foreign key finds its row. */
function inForeignKeyOrder(
  tables: string[],
  edges: { child: string; parent: string }[]
) {
  const ordered: string[] = []
  const visit = (table: string, path: Set<string>) => {
    if (ordered.includes(table) || path.has(table)) return // a cycle: break it here
    path.add(table)
    for (const e of edges)
      if (e.child === table && e.parent !== table) visit(e.parent, path)
    ordered.push(table)
  }
  for (const table of tables) visit(table, new Set())
  return ordered
}

// Not copied: the job history belongs to this install, and holds this very copy as running.
const NOT_COPIED = new Set(["job", "job_log"])

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`

// Same text for the same row on both servers, whatever their settings.
const STABLE_TEXT = `SET LOCAL TimeZone = 'UTC'; SET LOCAL DateStyle = 'ISO, YMD'; SET LOCAL IntervalStyle = 'postgres'; SET LOCAL extra_float_digits = 3`

/**
 * A table's row count and an order-independent digest of its rows: the sum of each row's md5
 * (first 60 bits), computed by the database in constant memory.
 */
async function digest(sql: SQL, table: string) {
  const [row] = await sql.unsafe(
    `SELECT count(*)::text AS rows,
      coalesce(sum(('x' || substr(md5(t::text), 1, 15))::bit(60)::bigint), 0)::text AS sum
     FROM ${quote(table)} t`
  )
  return `${row.rows}:${row.sum}`
}

export type CopyProgress = {
  /** Setting up the new database, copying rows, or checking the copy against the original. */
  phase: "preparing" | "copying" | "checking"
  table: string | null
  tablesDone: number
  tablesTotal: number
  rowsDone: number
  rowsTotal: number
  /** Each table in copy order: its rows in the original, and how many are copied so far. */
  tables: { name: string; rows: number; copied: number }[]
}

/**
 * Drops the foreign keys and secondary indexes of `tables` for a bulk load, and returns the
 * statements that bring them back. Rebuilding an index once is far faster than updating it per
 * row; in the copy's transaction, nobody ever sees the tables without them. Primary keys and
 * unique constraints stay.
 */
async function setAside(tx: SQL, tables: string[]) {
  const foreignKeys: { tbl: string; name: string; def: string }[] = await tx`
    SELECT k.conrelid::regclass::text AS tbl, k.conname AS name,
      pg_get_constraintdef(k.oid) AS def
    FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid
    WHERE k.contype = 'f' AND c.relnamespace = 'public'::regnamespace
      AND c.relname IN ${tx(tables)}`
  const indexes: { name: string; def: string }[] = await tx`
    SELECT i.indexrelid::regclass::text AS name, pg_get_indexdef(i.indexrelid) AS def
    FROM pg_index i JOIN pg_class c ON c.oid = i.indrelid
    WHERE c.relnamespace = 'public'::regnamespace AND c.relname IN ${tx(tables)}
      AND NOT i.indisprimary
      AND NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conindid = i.indexrelid)`
  for (const fk of foreignKeys)
    await tx.unsafe(`ALTER TABLE ${fk.tbl} DROP CONSTRAINT ${quote(fk.name)}`)
  for (const index of indexes) await tx.unsafe(`DROP INDEX ${index.name}`)
  return {
    foreignKeys: foreignKeys.length,
    indexes: indexes.length,
    // Indexes first: a foreign key checks its rows through the parent's index.
    restore: [
      ...indexes.map((index) => index.def),
      ...foreignKeys.map(
        (fk) =>
          `ALTER TABLE ${fk.tbl} ADD CONSTRAINT ${quote(fk.name)} ${fk.def}`
      ),
    ],
  }
}

/**
 * Streams one table from the snapshot into the target with COPY, in text format (portable across
 * Postgres versions), counting rows as they pass. Memory stays flat: the stream holds a few chunks
 * at a time, however big the table.
 */
async function streamTable(
  snapshot: SQL,
  tx: SQL,
  table: string,
  onRows: (n: number) => void,
  signal?: AbortSignal
) {
  // The target's columns, by name: the same list on both sides, whatever their column order.
  const columns: { name: string }[] = await tx`
    SELECT attname AS name FROM pg_attribute
    WHERE attrelid = ${`public.${quote(table)}`}::regclass
      AND attnum > 0 AND NOT attisdropped AND attgenerated = ''
    ORDER BY attnum`
  const list = columns.map((c) => quote(c.name)).join(", ")
  const from = snapshot
    .unsafe(`COPY ${quote(table)} (${list}) TO STDOUT`)
    .readable()
  const into = tx.unsafe(`COPY ${quote(table)} (${list}) FROM STDIN`).writable()
  // In text format each row ends with a newline; newlines inside values are escaped.
  const counter = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, out) {
      let n = 0
      for (const byte of chunk) if (byte === 10) n++
      if (n) onRows(n)
      out.enqueue(chunk)
    },
  })
  await from.pipeThrough(counter).pipeTo(into, { signal })
}

/** Foreign keys between Vendra's tables in the database at `sql`, by table name. */
async function foreignKeys(sql: SQL) {
  const edges = (await sql`
    SELECT c.conrelid::regclass::text AS child, c.confrelid::regclass::text AS parent
    FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
    WHERE c.contype = 'f' AND n.nspname = 'public'`) as {
    child: string
    parent: string
  }[]
  const unquote = (name: string) => name.replace(/^"|"$/g, "")
  return edges.map((e) => ({
    child: unquote(e.child),
    parent: unquote(e.parent),
  }))
}

/**
 * Brings a finished copy at `targetUrl` up to date, just before Vendra switches to it: applies
 * migrations added since, finds the tables that changed since the copy, and copies them again
 * from one snapshot, with every table that refers to them (their rows go too), in one
 * transaction checked by digests. The caller keeps writes out meanwhile, or they'd be lost.
 * Returns the tables copied again.
 */
export async function catchUpCopy(
  sourceUrl: string,
  targetUrl: string,
  /** Runs last in the target's transaction, e.g. to add an audit event. */
  andThen?: (tx: SQL) => Promise<unknown>
): Promise<string[]> {
  await migrate(libpqUrl(targetUrl))
  const source = connect(sourceUrl)
  const target = connect(targetUrl)
  try {
    const edges = await foreignKeys(target)
    const order = inForeignKeyOrder(
      (await migrationTables()).filter((t) => !NOT_COPIED.has(t)),
      edges
    )
    return await source.begin(
      "isolation level repeatable read read only",
      async (snapshot) => {
        await snapshot.unsafe(STABLE_TEXT)
        return target.begin(async (tx) => {
          await tx.unsafe(STABLE_TEXT)
          const redo = new Set<string>()
          for (const table of order) {
            const [from, to] = await Promise.all([
              digest(snapshot, table),
              digest(tx, table),
            ])
            if (from !== to) redo.add(table)
          }
          // Deleting a table's rows takes the rows that refer to them: copy those again too.
          for (let grew = true; grew;) {
            grew = false
            for (const { child, parent } of edges)
              if (
                redo.has(parent) &&
                !redo.has(child) &&
                order.includes(child)
              ) {
                redo.add(child)
                grew = true
              }
          }
          const tables = order.filter((t) => redo.has(t))

          // Children first when deleting, parents first when loading: every key finds its row.
          for (const table of [...tables].reverse())
            await tx.unsafe(`DELETE FROM ${quote(table)}`)
          for (const table of tables) {
            await streamTable(snapshot, tx, table, () => {})
            if ((await digest(snapshot, table)) !== (await digest(tx, table)))
              throw new Error(
                `The copy of ${table} doesn't match the original.`
              )
          }
          await andThen?.(tx)
          return tables
        })
      }
    )
  } finally {
    await Promise.all([source.close(), target.close()])
  }
}

const count = (n: number) => n.toLocaleString("en-US")
const rows = (n: number) => `${count(n)} row${n === 1 ? "" : "s"}`
const since = (start: number) => `${((Date.now() - start) / 1000).toFixed(1)}s`

/**
 * Copies this shop's data from `sourceUrl` into the database at `targetUrl`: applies the
 * migrations there, then streams Vendra's tables from a consistent snapshot with COPY into one
 * transaction, its indexes and foreign keys rebuilt after the load. Before committing, every table's row count and digest must match the source's;
 * else nothing is kept. Other tables there are left alone.
 */
export async function copyDatabase(
  sourceUrl: string,
  targetUrl: string,
  { report: onProgress, log, signal }: JobContext<CopyProgress>
) {
  const stopIfCancelled = () => {
    if (signal?.aborted) throw new JobCancelled()
  }
  const source = connect(sourceUrl)
  const target = connect(targetUrl)
  try {
    if (await holdsShop(target))
      throw new Error(
        "That database already holds a Vendra shop. Use an empty one."
      )

    onProgress({
      phase: "preparing",
      table: null,
      tablesDone: 0,
      tablesTotal: 0,
      rowsDone: 0,
      rowsTotal: 0,
      tables: [],
    })
    log("Setting up the new database's tables.")
    const applied = await migrate(libpqUrl(targetUrl), (line) =>
      log(line.replace(/^applied /, "Applied migration "))
    )
    log(
      applied
        ? `The new database is set up (${applied} migrations).`
        : "The new database was set up already."
    )
    const order = inForeignKeyOrder(
      (await migrationTables()).filter((t) => !NOT_COPIED.has(t)),
      await foreignKeys(target)
    )

    return await source.begin(
      "isolation level repeatable read read only",
      async (snapshot) => {
        await snapshot.unsafe(STABLE_TEXT)
        const tables: CopyProgress["tables"] = []
        for (const table of order) {
          const [row] = await snapshot.unsafe(
            `SELECT count(*)::float8 AS n FROM ${quote(table)}`
          )
          tables.push({ name: table, rows: row.n, copied: 0 })
        }
        const progress: CopyProgress = {
          phase: "copying",
          table: null,
          tablesDone: 0,
          tablesTotal: order.length,
          rowsDone: 0,
          rowsTotal: tables.reduce((sum, t) => sum + t.rows, 0),
          tables,
        }
        // A copy of the list: the saved progress mustn't change under the next write.
        const send = () =>
          onProgress({ ...progress, tables: tables.map((t) => ({ ...t })) })
        send()
        log(
          `Copying ${rows(progress.rowsTotal)} in ${order.length} tables, from a snapshot of the original.`
        )

        return target.begin(async (tx) => {
          await tx.unsafe(STABLE_TEXT)
          // Rows the migrations seed (the default settings) make way for the shop's own.
          for (const table of [...order].reverse())
            await tx.unsafe(`DELETE FROM ${quote(table)}`)

          const aside = await setAside(tx, order)
          log(
            `Set aside ${aside.indexes} indexes and ${aside.foreignKeys} foreign keys, to rebuild after loading.`
          )

          for (const entry of tables) {
            stopIfCancelled()
            const table = entry.name
            const start = Date.now()
            progress.table = table
            send()
            try {
              await streamTable(
                snapshot,
                tx,
                table,
                (n) => {
                  progress.rowsDone += n
                  entry.copied += n
                  send()
                },
                signal
              )
            } catch (error) {
              stopIfCancelled() // an abort ends the stream with an AbortError
              throw error
            }
            progress.tablesDone++
            log(`Copied ${table}: ${rows(entry.copied)} in ${since(start)}.`)
          }

          const rebuilt = Date.now()
          log("Rebuilding the indexes and foreign keys.")
          for (const statement of aside.restore) {
            stopIfCancelled()
            await tx.unsafe(statement)
          }
          log(`Rebuilt them in ${since(rebuilt)}.`)

          // A serial column's next value must come after the copied rows.
          const serials = (await tx`
            SELECT table_name, column_name FROM information_schema.columns
            WHERE table_schema = 'public' AND column_default LIKE 'nextval(%'`) as {
            table_name: string
            column_name: string
          }[]
          for (const { table_name, column_name } of serials)
            if (order.includes(table_name))
              await tx`SELECT setval(pg_get_serial_sequence(${quote(table_name)}, ${column_name}), coalesce((SELECT max(${tx(column_name)}) FROM ${tx(table_name)}), 0) + 1, false)`

          // The digest check: a mismatch throws, which rolls the whole copy back.
          progress.phase = "checking"
          progress.table = null
          send()
          log("Checking every table against the original.")
          for (const table of order) {
            stopIfCancelled()
            progress.table = table
            send() // a big table's digest takes a while
            const [from, to] = await Promise.all([
              digest(snapshot, table),
              digest(tx, table),
            ])
            if (from !== to)
              throw new Error(
                `The copy of ${table} doesn't match the original, so nothing was kept.`
              )
            log(`${table} matches the original.`)
          }
          progress.table = null
          send()
          log(`Saving the copy: ${rows(progress.rowsDone)}.`)

          return { tables: order.length, rows: progress.rowsDone }
        })
      }
    )
  } finally {
    await Promise.all([source.close(), target.close()])
  }
}

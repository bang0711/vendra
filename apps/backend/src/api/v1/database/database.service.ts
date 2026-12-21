import { randomUUID } from "node:crypto"
import { lookup } from "node:dns/promises"
import { rename, writeFile } from "node:fs/promises"

import { verifyPassword } from "better-auth/crypto"

import type { Job } from "../../../generated/prisma/client"
import type { AuditEntry } from "../../../lib/audit"
import {
  catchUpCopy,
  connect,
  copyDatabase,
  holdsShop,
  type CopyProgress,
} from "../../../lib/copy-database"
import { SWITCH_FILE } from "../../../lib/database-url"
import {
  cancelJob,
  clearJobInput,
  defineJob,
  jobInput,
  latestJob,
} from "../../../lib/jobs"
import { maintenance } from "../../../lib/maintenance"
import { strayObjects } from "../../../lib/migrate"
import { prisma } from "../../../lib/prisma"

const own = () => process.env.DATABASE_URL ?? ""

const KIND = "database-copy"

const EMPTY: CopyProgress = {
  phase: "preparing",
  table: null,
  tablesDone: 0,
  tablesTotal: 0,
  rowsDone: 0,
  rowsTotal: 0,
  tables: [],
}

/** A copy job as Admin > Database follows it: the saved job with its progress spread out. */
const view = (job: Job) => ({
  id: job.id,
  state: job.state,
  target: job.target,
  startedAt: job.startedAt?.toISOString() ?? null,
  finishedAt: job.finishedAt?.toISOString() ?? null,
  error: job.error,
  // A finished copy keeps its URL (sealed) for the switch; one from before that doesn't.
  addressSaved: job.input !== null,
  ...EMPTY,
  ...(job.progress as Partial<CopyProgress>),
})

/** "host / name" of a database URL, without its user or password. */
export function address(url: string) {
  try {
    const { host, pathname } = new URL(url)
    return `${host} / ${pathname.slice(1)}`
  } catch {
    return "an address that isn't a URL"
  }
}

/** Same server, port and database name: the same database, whatever the credentials. */
function sameDatabase(a: string, b: string) {
  const [x, y] = [new URL(a), new URL(b)]
  return x.host === y.host && x.pathname === y.pathname
}

const unfinished = (state?: Job["state"]) =>
  state === "queued" || state === "running"

const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const version = (full: string) => full.split(" ")[0] ?? full

/** "a, b, c and 4 more". */
const list = (names: string[]) =>
  names.length > 3
    ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more`
    : names.join(", ")

const HOLDS_SHOP =
  "That database already holds a Vendra shop. Use an empty one."

/**
 * The copy job. It checks the target again first: a rerun may come long after the first try,
 * when the database may have changed.
 */
const runCopy = defineJob<{ url: string }, CopyProgress>(
  KIND,
  async ({ url }, job) => {
    job.log(`Checking ${address(url)}.`)
    const checked = await DatabaseService.check(url)
    if (!checked.ok) throw new Error(checked.error)
    if (checked.state === "shop") throw new Error(HOLDS_SHOP)
    job.log(`It answers (PostgreSQL ${checked.version}) and holds no shop.`)
    await copyDatabase(own(), url, job)
  },
  // The URL stays (sealed) until the switch, so the owner needn't enter it again.
  { keepInput: true }
)

export const DatabaseService = {
  /** Where Vendra's data lives now, and how big it is. */
  async current() {
    const url = new URL(own())
    const sql = connect(own())
    try {
      const [row] = await sql`
        SELECT current_setting('server_version') AS version,
          pg_database_size(current_database())::float8 AS size,
          (SELECT count(*)::int FROM pg_tables WHERE schemaname = 'public') AS tables`
      return {
        version: version(row.version),
        host: url.port ? `${url.hostname}:${url.port}` : url.hostname,
        name: url.pathname.slice(1),
        sizeBytes: row.size,
        tables: row.tables,
        // A Docker install restarts the backend itself; elsewhere, switching is done by hand.
        canSwitch: SWITCH_FILE !== null,
      }
    } finally {
      await sql.close()
    }
  },

  /** Connects to a database the owner entered and says whether it can take a copy. */
  async check(
    url: string
  ): Promise<
    | { ok: true; version: string; state: "empty" | "shop" }
    | { ok: false; error: string }
  > {
    if (sameDatabase(url, own()))
      return { ok: false, error: "That's the database Vendra uses now." }
    const { hostname, port } = new URL(url)
    const host = hostname.replace(/^\[|\]$/g, "")
    if (!(await lookup(host).catch(() => null)))
      return {
        ok: false,
        error: `Can't find the host ${host}. Check the spelling and its DNS.`,
      }
    let sql
    try {
      sql = connect(url)
      const [row] =
        await sql`SELECT current_setting('server_version') AS version`
      const stray = await strayObjects(sql)
      if (stray.length)
        return {
          ok: false,
          error: `This database holds part of Vendra from a setup that didn't finish (${list(stray)}). Use an empty database, or clear this one and check it again.`,
        }
      return {
        ok: true,
        version: version(row.version),
        state: (await holdsShop(sql)) ? "shop" : "empty",
      }
    } catch (error) {
      const code = (error as { code?: string }).code ?? ""
      return {
        ok: false,
        error: code.startsWith("ERR_POSTGRES_CONNECTION")
          ? `Nothing answered at ${host}:${port || 5432}. Check the port, and that the database accepts connections from this server.`
          : `Couldn't connect: ${reason(error)}`,
      }
    } finally {
      await sql?.close()
    }
  },

  /** Is this the signed-in user's password? Users who sign in only by email have none. */
  async passwordMatches(userId: string, password: string) {
    const account = await prisma.account.findFirst({
      where: { userId, providerId: "credential" },
      select: { password: true },
    })
    return Boolean(
      account?.password &&
      (await verifyPassword({ hash: account.password, password }))
    )
  },

  /** The copy running now, or the last one; null before any. */
  async job() {
    const job = await latestJob(KIND)
    return job && view(job)
  },

  /**
   * Starts copying the shop into the database at `url` as a background job, which `job` follows
   * and the job monitor watches. Vendra keeps running on its own database meanwhile.
   */
  async startCopy(
    url: string
  ): Promise<
    | { ok: true; job: ReturnType<typeof view> }
    | { ok: false; error: string; busy?: boolean }
  > {
    if (
      await prisma.job.count({
        where: { kind: KIND, state: { in: ["queued", "running"] } },
      })
    )
      return { ok: false, busy: true, error: "A copy is already running." }
    const checked = await this.check(url)
    if (!checked.ok) return checked
    if (checked.state === "shop")
      return {
        ok: false,
        error: HOLDS_SHOP,
      }

    // Only the newest finished copy can be switched to: older ones needn't keep a password.
    await clearJobInput(KIND)
    const job = await runCopy(address(url), { url })
    return { ok: true, job: view(job) }
  },

  /**
   * Switches Vendra to the database at `url`, which must hold the last finished copy: turns
   * writes away (lib/maintenance.ts), brings the copy up to date with what changed since, adds
   * `event` to its audit log, and saves the URL in SWITCH_FILE. The caller then restarts the
   * backend, which reads it before connecting (lib/database-url.ts). On failure, nothing changed
   * and writes are let in again.
   */
  async switchTo(
    /** Only for a copy that didn't keep its URL (made before copies did). */
    enteredUrl: string | undefined,
    event: Omit<AuditEntry, "target">
  ): Promise<
    | { ok: true; target: string }
    | { ok: false; error: string; conflict?: boolean }
  > {
    if (!SWITCH_FILE)
      return {
        ok: false,
        conflict: true,
        error:
          "This backend doesn't run in a Vendra install, so it can't restart itself. Set DATABASE_URL to the new database and restart it.",
      }
    const job = await latestJob(KIND)
    if (job?.state !== "done")
      return {
        ok: false,
        conflict: true,
        error: "Copy the shop to another database first.",
      }
    const saved = (await jobInput<{ url: string }>(job))?.url
    const url = saved ?? enteredUrl
    if (!url)
      return {
        ok: false,
        conflict: true,
        error: `Enter the URL of ${job.target}: this copy didn't keep it.`,
      }
    if (!saved && address(url) !== job.target)
      return {
        ok: false,
        conflict: true,
        error: `That's not the database the shop was copied to (${job.target}).`,
      }
    if (maintenance.on)
      return { ok: false, conflict: true, error: "A switch is under way." }

    maintenance.on = true
    try {
      await catchUpCopy(
        own(),
        url,
        (tx) =>
          tx`INSERT INTO audit_event (id, "actorId", "actorEmail", action, target, details, ip)
          VALUES (${randomUUID()}, ${event.actor?.id ?? null}, ${event.actor?.email ?? null},
            ${event.action}, ${job.target}, ${JSON.stringify(event.details ?? null)}::jsonb,
            ${event.ip ?? null})`
      )
      // Written whole, then renamed: a crash mid-write can't leave half a URL behind.
      const temp = `${SWITCH_FILE}.tmp`
      await writeFile(temp, `${url}\n`, { mode: 0o600 })
      await rename(temp, SWITCH_FILE)
      // The old database stays behind: it mustn't keep the new one's password.
      await clearJobInput(KIND).catch((error) =>
        console.error("[database] couldn't clear the copy's saved URL", error)
      )
      return { ok: true, target: job.target } // writes stay out until the restart
    } catch (error) {
      maintenance.on = false
      return {
        ok: false,
        error: `Couldn't bring the copy up to date, so Vendra stays on this database: ${reason(error)}`,
      }
    }
  },

  /** Stops the copy waiting or running; nothing is kept in the new database. */
  async cancelCopy() {
    const job = await latestJob(KIND)
    if (!job || !unfinished(job.state) || !(await cancelJob(job.id)))
      return null
    return view(job)
  },
}

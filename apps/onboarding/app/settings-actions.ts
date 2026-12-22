"use server"

import { join } from "node:path"

import type { StorageDraft } from "@workspace/ui/lib/storage-providers"

import { docker, tail } from "@/lib/docker"
import { readEnv } from "@/lib/env-file"
import { DEV, installDir, isInstalled } from "@/lib/install-dir"
import { writeCompose, writeEnvFile } from "@/lib/install-files"
import type {
  ActionResult,
  Addresses,
  Database,
  DataMode,
  Owner,
} from "@/lib/install-types"
import {
  clearSwitchedDatabase,
  switchedDatabaseUrl,
} from "@/lib/switched-database"
import {
  addressesEnv,
  checkOwner,
  databaseEnv,
  storageEnv,
} from "@/lib/validate"

const fail = (error: string): ActionResult => ({ ok: false, error })

// Says "t" when the database at TARGET_URL already holds Vendra's tables, "f" when not.
const PROBE = `psql "$TARGET_URL" -v ON_ERROR_STOP=1 -tAc "SELECT to_regclass('public._prisma_migrations') IS NOT NULL"`

// Vendra's tables live in the public schema. The schema itself is left out of the restore: the
// new database has one already, maybe with other tables, and those are left alone. One
// transaction: a failed copy leaves the new database as it was.
const COPY = `set -e
pg_dump --format=custom --schema=public --no-owner --no-acl --file=/tmp/vendra.dump "$SOURCE_URL"
pg_restore --list /tmp/vendra.dump | grep -v -e ' SCHEMA - public ' -e ' COMMENT - SCHEMA public ' > /tmp/vendra.list
pg_restore --use-list=/tmp/vendra.list --no-owner --no-acl --single-transaction --exit-on-error --dbname="$TARGET_URL" /tmp/vendra.dump`

// Options Prisma reads from the URL but pg_dump and psql reject.
const PRISMA_ONLY = [
  "schema",
  "pgbouncer",
  "connection_limit",
  "pool_timeout",
  "statement_cache_size",
  "socket_timeout",
  "sslaccept",
]

function libpqUrl(raw: string) {
  const url = new URL(raw)
  for (const key of PRISMA_ONLY) url.searchParams.delete(key)
  return url.toString()
}

function toggle(set: Set<string>, item: string, on: boolean) {
  if (on) set.add(item)
  else set.delete(item)
}

/**
 * Change settings, for an install that's done: new addresses, another database and/or another
 * place for uploaded files. Restarts
 * Vendra with them; when it doesn't come up, puts the old settings back.
 */
export async function applySettings(input: {
  addresses: Addresses
  database: Database
  storage: StorageDraft
  data: DataMode
  owner: Owner
}): Promise<ActionResult> {
  const dir = installDir()
  if (!dir) return fail("VENDRA_DIR isn't set to an absolute path.")
  if (!(await isInstalled(dir))) return fail("Vendra isn't installed here yet.")

  const addresses = addressesEnv(input.addresses)
  if (!addresses.ok) return addresses
  const database = databaseEnv(input.database)
  if (!database.ok) return database

  const before = await readEnv(join(dir, ".env"))
  const storage = storageEnv(input.storage, before)
  if (!storage.ok) return storage
  // A switch made in Admin > Database is where Vendra runs now; .env takes it over below.
  const switched = await switchedDatabaseUrl(dir)
  if (switched) before.DATABASE_URL = switched
  const internal = `postgres://vendra:${before.POSTGRES_PASSWORD}@postgres:5432/vendra`
  const from = before.DATABASE_URL || internal
  const to = database.value.DATABASE_URL || internal
  const moving = from !== to

  let owner: Owner | null = null
  if (moving && input.data === "empty") {
    const checked = checkOwner(input.owner)
    if (!checked.ok) return checked
    owner = checked.value
  }

  const profiles = new Set(
    (before.COMPOSE_PROFILES ?? "").split(",").filter(Boolean)
  )
  toggle(profiles, "postgres", !input.database.external)
  toggle(profiles, "storefront", input.addresses.storefront)
  toggle(profiles, "rustfs", storage.value.STORAGE_KIND === "rustfs")
  const after = {
    ...before,
    ...addresses.value,
    ...database.value,
    ...storage.value,
    COMPOSE_PROFILES: [...profiles].join(","),
  }

  const compose = (args: string[], timeoutMs = 5 * 60_000) =>
    docker(["compose", ...args], { cwd: dir, timeoutMs })
  const dbTools = (
    script: string,
    env: Record<string, string>,
    timeoutMs: number
  ) =>
    docker(
      [
        "compose",
        "run",
        "--rm",
        "--no-deps",
        "-T",
        "db-tools",
        "sh",
        "-c",
        script,
      ],
      {
        cwd: dir,
        env,
        timeoutMs,
      }
    )
  const up = () =>
    compose(
      [
        "up",
        "--detach",
        "--wait",
        "--wait-timeout",
        "600",
        ...(DEV ? ["--build"] : []),
      ],
      20 * 60_000
    )

  try {
    // This release's compose file: an older one has no db-tools.
    await writeCompose(dir)
  } catch (error) {
    return fail(
      `Couldn't write to ${dir}: ${error instanceof Error ? error.message : error}`
    )
  }

  if (moving) {
    if (!input.database.external) {
      const started = await compose([
        "--profile",
        "postgres",
        "up",
        "--detach",
        "--wait",
        "postgres",
      ])
      if (started.code !== 0)
        return fail(
          `Couldn't start the database on this server.\n\n${tail(started.output)}`
        )
    }

    const probe = await dbTools(PROBE, { TARGET_URL: libpqUrl(to) }, 2 * 60_000)
    if (probe.code !== 0)
      return fail(
        `Couldn't reach the new database.\n\n${tail(probe.output, 4)}`
      )
    const hasVendra = probe.output.trim().split("\n").at(-1) === "t"
    if (input.data === "keep" && !hasVendra)
      return fail(
        "The new database holds no Vendra shop. Copy the shop's data, or start with an empty shop."
      )
    if (input.data !== "keep" && hasVendra)
      return fail(
        "The new database already holds a Vendra shop. Choose Use the data already there, or empty that database first."
      )

    if (input.data === "copy") {
      // Nothing may change the old database while it's being copied.
      await compose(["stop", "backend"])
      const copied = await dbTools(
        COPY,
        { SOURCE_URL: libpqUrl(from), TARGET_URL: libpqUrl(to) },
        60 * 60_000
      )
      if (copied.code !== 0) {
        await up()
        return fail(
          `Couldn't copy the data, so Vendra still uses the old database.\n\n${tail(copied.output)}`
        )
      }
    }
  }

  await writeEnvFile(dir, after)
  // Else the backend would still start on the switched database, whatever .env says.
  if (switched && !(await clearSwitchedDatabase(dir))) {
    await writeEnvFile(dir, before)
    return fail(
      "Couldn't clear the database switch made in Admin > Database, so nothing changed. Try again."
    )
  }
  const started = await up()
  if (started.code !== 0) {
    const logs = await compose(
      ["logs", "--no-color", "--tail", "15", "backend"],
      30_000
    )
    await writeEnvFile(dir, before)
    await up()
    return fail(
      `Vendra didn't start with the new settings, so it's back on the old ones.\n\n${tail(started.output)}\n\nBackend log:\n${tail(logs.output, 15)}`
    )
  }

  // Off their profile, these keep running until stopped. The database keeps its data in its
  // volume, ready if you switch back.
  if (moving && from === internal)
    await compose(["--profile", "postgres", "stop", "postgres"])
  if (before.STOREFRONT_SITE && !input.addresses.storefront)
    await compose(["--profile", "storefront", "stop", "storefront"])
  if (before.RUSTFS_ENDPOINT && !storage.value.RUSTFS_ENDPOINT)
    await compose(["--profile", "rustfs", "stop", "rustfs"])

  if (owner) {
    const created = await docker(
      ["compose", "exec", "-T", "backend", "vendra", "create-owner"],
      { cwd: dir, stdin: JSON.stringify(owner), timeoutMs: 60_000 }
    )
    if (created.code !== 0)
      return fail(
        `Vendra runs with the new settings, but the owner account wasn't created.\n\n${tail(created.output)}`
      )
  }

  // As after an install: stop, so the port and the Docker socket don't stay open.
  if (process.env.EXIT_AFTER_INSTALL === "true")
    setTimeout(() => process.exit(0), 3000)
  return { ok: true }
}

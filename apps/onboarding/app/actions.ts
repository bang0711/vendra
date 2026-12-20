"use server"

import { randomBytes } from "node:crypto"
import { chown, copyFile, mkdir, stat, writeFile } from "node:fs/promises"
import { join } from "node:path"

import { MAILPIT_PORT } from "@/config/email-modes"
import { docker, tail } from "@/lib/docker"
import { formatEnv, readEnv } from "@/lib/env-file"
import {
  DEV,
  installDir,
  INSTALLED_KEY,
  isInstalled,
  repoRoot,
  templatesDir,
} from "@/lib/install-dir"
import type {
  ActionResult,
  Addresses,
  Database,
  Owner,
  Smtp,
  TestResult,
} from "@/lib/install-types"
import { addressesEnv, checkOwner, databaseEnv, smtpEnv } from "@/lib/validate"

const ENV_HEADER = `# Vendra, written by the installer. Edit, then run \`docker compose up -d\` here to apply.
# Keep POSTGRES_PASSWORD and BETTER_AUTH_SECRET: changing them locks you out of the database
# and the saved sign-in keys.`

const NO_DIR: ActionResult = {
  ok: false,
  error: "VENDRA_DIR isn't set to an absolute path.",
}

// Dev only: Compose loads this file by itself and builds the vendra image from the repo, so
// testing the install needs no `bun run docker:build` first, and always runs the current code.
const devOverride =
  () => `# Dev only (written by the installer under next dev): build the image from the repo.
x-build: &build
  build: ${repoRoot()}
services:
  backend: *build
  admin: *build
  storefront: *build
  caddy: *build
`

// The installer's own image (set in the Dockerfile), so it installs its own release.
const IMAGE = process.env.VENDRA_IMAGE ?? "vendra/vendra:latest"

// Run inside a vendra container: connects like the backend will, and says what's there.
// Bun only says "Failed to connect", so it looks the host up first to tell the cases apart.
const DB_PROBE = `
const url = new URL(process.env.DATABASE_URL)
const host = url.hostname.replace(/^\\[|\\]$/g, "")
const sql = new Bun.SQL(process.env.DATABASE_URL, { connectionTimeout: 10, prepare: false })
try {
  await Bun.dns.lookup(host).catch(() => {
    throw new Error("Can't find the host " + host + ". Check the spelling and its DNS.")
  })
  const [row] = await sql\`SELECT current_setting('server_version') AS version,
    (SELECT count(*)::int FROM pg_tables WHERE schemaname = 'public') AS tables,
    to_regclass('public._prisma_migrations') IS NOT NULL AS vendra\`
  console.log(JSON.stringify(row))
} catch (error) {
  console.error(
    error.code?.startsWith("ERR_POSTGRES_CONNECTION")
      ? "Nothing answered at " + url.host + ". Check the port, and that the database accepts connections from this server."
      : error.message
  )
  process.exitCode = 1
} finally {
  await sql.close()
}`

const secret = (bytes: number) => randomBytes(bytes).toString("hex")

/** Hands a written file to whoever owns the install folder (the installer runs as root). */
async function giveToDirOwner(dir: string, file: string) {
  if (process.getuid?.() !== 0) return
  const { uid, gid } = await stat(dir)
  await chown(file, uid, gid)
}

/** Step 1: docker-compose.yml and .env into VENDRA_DIR. Safe to run again with new answers. */
export async function writeConfig(input: {
  addresses: Addresses
  database: Database
  smtp: Smtp
}): Promise<ActionResult> {
  const dir = installDir()
  if (!dir) return NO_DIR
  if (await isInstalled(dir))
    return { ok: false, error: "Vendra is already installed here." }

  const addresses = addressesEnv(input.addresses)
  if (!addresses.ok) return addresses
  const database = databaseEnv(input.database)
  if (!database.ok) return database
  const smtp = smtpEnv(input.smtp)
  if (!smtp.ok) return smtp

  // The optional services to start (docker-compose.yml profiles).
  const profiles = [
    !input.database.external && "postgres",
    input.addresses.storefront && "storefront",
    input.smtp.mode === "mailpit" && "mailpit",
  ].filter(Boolean)

  // On a retry, keep the secrets: the database was already created with this password.
  const envPath = join(dir, ".env")
  const previous = await readEnv(envPath)
  const env = {
    COMPOSE_PROFILES: profiles.join(","),
    ...addresses.value,
    // Compose needs it even with an external database; it's ready if you switch back.
    POSTGRES_PASSWORD: previous.POSTGRES_PASSWORD || secret(24),
    BETTER_AUTH_SECRET: previous.BETTER_AUTH_SECRET || secret(32),
    ...database.value,
    // The default; the test inbox's own port from the Email step replaces it.
    MAILPIT_PORT: String(MAILPIT_PORT),
    ...smtp.value,
    VENDRA_IMAGE: IMAGE,
  }

  try {
    await mkdir(dir, { recursive: true })
    if (DEV)
      await writeFile(join(dir, "docker-compose.override.yml"), devOverride())
    const composePath = join(dir, "docker-compose.yml")
    await copyFile(join(templatesDir(), "docker-compose.yml"), composePath)
    await giveToDirOwner(dir, composePath)
    await writeFile(envPath, formatEnv(ENV_HEADER, env), { mode: 0o600 })
    await giveToDirOwner(dir, envPath)
  } catch (error) {
    return {
      ok: false,
      error: `Couldn't write to ${dir}: ${error instanceof Error ? error.message : error}`,
    }
  }
  return { ok: true }
}

/**
 * The Database step's Test connection: connects from a throwaway vendra container with the
 * backend's network setup (host.docker.internal included), so the answer matches the backend's.
 */
export async function testDatabase(url: string): Promise<TestResult> {
  const database = databaseEnv({ external: true, url })
  if (!database.ok) return database

  const { code, output } = await docker(
    [
      "run",
      "--rm",
      // Never fetch an image here: it would get the database password.
      "--pull",
      "never",
      "--user",
      "bun",
      "--add-host",
      "host.docker.internal:host-gateway",
      // The URL comes from the docker CLI's environment, not the command line.
      "--env",
      "DATABASE_URL",
      IMAGE,
      "bun",
      "-e",
      DB_PROBE,
    ],
    {
      cwd: process.cwd(),
      env: { DATABASE_URL: database.value.DATABASE_URL ?? "" },
      timeoutMs: 30_000,
    }
  )

  if (code !== 0)
    return {
      ok: false,
      error: /Unable to find image|No such image/.test(output)
        ? `The ${IMAGE} image isn't on this machine. Build it first: bun run docker:build.`
        : tail(output, 4),
    }

  const found: { version: string; tables: number; vendra: boolean } =
    JSON.parse(output.trim().split("\n").at(-1) ?? "{}")
  const contents = found.vendra
    ? "It already holds Vendra's tables; Vendra keeps their data."
    : found.tables === 0
      ? "It's empty; Vendra creates its tables."
      : `It has ${found.tables} other tables; Vendra adds its own next to them.`
  return {
    ok: true,
    detail: `Connected to PostgreSQL ${found.version.split(" ")[0]}. ${contents}`,
  }
}

/** Step 2: pulls the images and starts every container, then waits until they're healthy. */
export async function startServices(): Promise<ActionResult> {
  const dir = installDir()
  if (!dir) return NO_DIR

  const { code, output } = await docker(
    [
      "compose",
      "up",
      "--detach",
      "--wait",
      "--wait-timeout",
      "600",
      // Dev: rebuild from the current code (cached layers keep it quick when little changed).
      ...(DEV ? ["--build"] : []),
    ],
    { cwd: dir, timeoutMs: 20 * 60_000 }
  )
  if (code === 0) return { ok: true }

  // Compose only says which container failed; the backend's log says why (e.g. it can't reach
  // the database).
  const logs = await docker(
    ["compose", "logs", "--no-color", "--tail", "15", "backend"],
    { cwd: dir, timeoutMs: 30_000 }
  )
  return {
    ok: false,
    error: `${tail(output)}\n\nBackend log:\n${tail(logs.output, 15)}`,
  }
}

/** Step 3: the owner account, made inside the backend container; then the install is done. */
export async function createOwner(input: Owner): Promise<ActionResult> {
  const dir = installDir()
  if (!dir) return NO_DIR
  const owner = checkOwner(input)
  if (!owner.ok) return owner

  // The password goes in on stdin, never as an argument others could see in a process list.
  const { code, output } = await docker(
    ["compose", "exec", "-T", "backend", "vendra", "create-owner"],
    { cwd: dir, stdin: JSON.stringify(owner.value), timeoutMs: 60_000 }
  )
  if (code !== 0) return { ok: false, error: tail(output) }

  const envPath = join(dir, ".env")
  const env = await readEnv(envPath)
  await writeFile(
    envPath,
    formatEnv(ENV_HEADER, {
      ...env,
      [INSTALLED_KEY]: new Date().toISOString(),
    }),
    { mode: 0o600 }
  )

  // In the Docker image the installer's job is over: stop, so its port and the Docker
  // socket it holds don't stay open.
  if (process.env.EXIT_AFTER_INSTALL === "true")
    setTimeout(() => process.exit(0), 3000)
  return { ok: true }
}

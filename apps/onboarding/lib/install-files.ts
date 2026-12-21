import "server-only"

import { chown, copyFile, mkdir, stat, writeFile } from "node:fs/promises"
import { join } from "node:path"

import { formatEnv } from "./env-file"
import { DEV, repoRoot, templatesDir } from "./install-dir"

const ENV_HEADER = `# Vendra, written by the installer. Edit, then run \`docker compose up -d\` here to apply.
# Keep POSTGRES_PASSWORD and BETTER_AUTH_SECRET: changing them locks you out of the database
# and the saved sign-in keys.`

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

/** Hands a written file to whoever owns the install folder (the installer runs as root). */
async function giveToDirOwner(dir: string, file: string) {
  if (process.getuid?.() !== 0) return
  const { uid, gid } = await stat(dir)
  await chown(file, uid, gid)
}

/** docker-compose.yml from this release (and the dev override) into the install folder. */
export async function writeCompose(dir: string) {
  await mkdir(dir, { recursive: true })
  if (DEV)
    await writeFile(join(dir, "docker-compose.override.yml"), devOverride())
  const composePath = join(dir, "docker-compose.yml")
  await copyFile(join(templatesDir(), "docker-compose.yml"), composePath)
  await giveToDirOwner(dir, composePath)
}

/** The install's .env, readable only by its owner: it holds the passwords. */
export async function writeEnvFile(dir: string, env: Record<string, string>) {
  const envPath = join(dir, ".env")
  await writeFile(envPath, formatEnv(ENV_HEADER, env), { mode: 0o600 })
  await giveToDirOwner(dir, envPath)
}

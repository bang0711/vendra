import "server-only"

import { isAbsolute, join } from "node:path"

import { readEnv } from "./env-file"

/** `next dev`: installs into the repo and builds the images from the current code. */
export const DEV = process.env.NODE_ENV !== "production"

/** The monorepo root (dev only: the server runs from apps/onboarding). */
export const repoRoot = () => join(process.cwd(), "../..")

/**
 * VENDRA_DIR, where the install's files go; in dev without it, .vendra-dev in the repo
 * (git-ignored). Null when it isn't an absolute path.
 */
export function installDir() {
  const dir =
    process.env.VENDRA_DIR ??
    (DEV ? join(repoRoot(), ".vendra-dev") : undefined)
  return dir && isAbsolute(dir) ? dir : null
}

export const templatesDir = () =>
  process.env.TEMPLATES_DIR ?? join(process.cwd(), "../../deployment")

/** Set in .env once the owner account exists; after that the installer only says so. */
export const INSTALLED_KEY = "INSTALLED_AT"

export async function isInstalled(dir: string) {
  return INSTALLED_KEY in (await readEnv(join(dir, ".env")))
}

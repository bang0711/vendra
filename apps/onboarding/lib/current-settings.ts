import "server-only"

import { join } from "node:path"

import { readEnv } from "./env-file"
import type { Addresses, Database } from "./install-types"
import { switchedDatabaseUrl } from "./switched-database"

/**
 * What an install runs with now, to fill in the Change settings form: its .env, and the database
 * Admin > Database switched to, if it did.
 */
export async function currentSettings(
  dir: string,
  fallbackStorefrontUrl: string
): Promise<{ addresses: Addresses; database: Database }> {
  const env = await readEnv(join(dir, ".env"))
  const profiles = (env.COMPOSE_PROFILES ?? "").split(",")
  const switched = await switchedDatabaseUrl(dir)
  return {
    addresses: {
      adminUrl: env.ADMIN_URL ?? "",
      storefront: profiles.includes("storefront"),
      storefrontUrl: env.STOREFRONT_URL || fallbackStorefrontUrl,
    },
    database: switched
      ? { external: true, url: switched }
      : { external: Boolean(env.DATABASE_URL), url: env.DATABASE_URL ?? "" },
  }
}

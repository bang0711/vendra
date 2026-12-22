import "server-only"

import { join } from "node:path"

import type { StorageDraft } from "@workspace/ui/lib/storage-providers"

import { readEnv } from "./env-file"
import type { Addresses, Database } from "./install-types"
import { switchedDatabaseUrl } from "./switched-database"

/**
 * What an install runs with now, to fill in the Change settings form: its .env, and the database
 * Admin > Database switched to, if it did. The storage secret stays here: only whether one is
 * saved goes to the form.
 */
export async function currentSettings(
  dir: string,
  fallbackStorefrontUrl: string
): Promise<{
  addresses: Addresses
  database: Database
  storage: StorageDraft
  storageSecret: boolean
}> {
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
    storage: {
      // Before STORAGE_*: the built-in RustFS when it ran, else a folder.
      preset:
        env.STORAGE_PRESET || (profiles.includes("rustfs") ? "rustfs" : "disk"),
      endpoint: env.STORAGE_ENDPOINT ?? "",
      region: env.STORAGE_REGION ?? "",
      bucket: env.STORAGE_BUCKET ?? "",
      accessKey: env.STORAGE_ACCESS_KEY ?? "",
      secret: "",
    },
    storageSecret: Boolean(env.STORAGE_SECRET_KEY),
  }
}

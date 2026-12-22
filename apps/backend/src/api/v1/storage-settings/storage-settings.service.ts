import { prisma } from "../../../lib/prisma"
import { open, seal } from "../../../lib/secret-box"
import {
  check,
  connect,
  installer,
  MEDIA_DIR,
  rustfs,
  rustfsStorage,
  type Settings,
} from "../../../lib/storage/connect"
import { diskStorage } from "../../../lib/storage/disk"
import type { Storage } from "../../../lib/storage/storage"
import type { StorageKind } from "./storage-settings.constant"

type Update = Omit<Settings, "secret"> & { secret?: string }

const ID = 1

type Active = {
  source: "admin" | "installer"
  settings: Settings
  storage: Storage
}

// Every upload and image view reads this, so keep it in memory until the settings change.
// shortcut: per process; with >1 API instance, a change reaches the others only on restart.
let cached: Promise<Active> | null = null

async function load(): Promise<Active> {
  const row = await prisma.storageSettings.findUnique({ where: { id: ID } })
  const settings: Settings = row
    ? {
        ...row,
        kind: row.kind as StorageKind,
        secret: row.secret ? await open(row.secret) : "",
      }
    : installer
  return {
    source: row ? "admin" : "installer",
    settings,
    storage: connect(settings),
  }
}

function active() {
  cached ??= load().catch((error) => {
    cached = null // don't keep a failed read
    throw error
  })
  return cached
}

const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** The settings in `body`, with the current secret when it's left out, or what's wrong. */
async function resolve(
  body: Update
): Promise<{ settings: Settings } | { error: string }> {
  const current = (await active()).settings
  const same =
    body.kind === current.kind &&
    body.endpoint.trim() === current.endpoint &&
    body.accessKey.trim() === current.accessKey
  // Else a stolen owner session could send the stored secret to a server it controls.
  if (body.secret === undefined && current.secret && !same)
    return {
      error: "Enter the secret key again: the provider or its address changed.",
    }
  if (
    body.endpoint.trim() &&
    !/^https?:\/\/[^\s/]+/i.test(body.endpoint.trim())
  )
    return { error: "The address must start with https:// (or http://)." }
  return {
    settings: {
      ...body,
      endpoint: body.endpoint.trim(),
      region: body.region.trim(),
      bucket: body.bucket.trim(),
      accessKey: body.accessKey.trim(),
      secret: body.secret ?? (same ? current.secret : ""),
    },
  }
}

export const StorageSettingsService = {
  /** What Admin > Storage shows; the secret itself never leaves the server. */
  async get() {
    const { source, settings } = await active()
    const { secret, ...shown } = settings
    return {
      source,
      ...shown,
      hasSecret: Boolean(secret),
      rustfs: Boolean(rustfs),
    }
  },

  /** Where new uploads go now, and its kind (saved with each file). */
  async current() {
    const { settings, storage } = await active()
    return { kind: settings.kind, storage }
  },

  /**
   * The storage a file saved with `kind` is read from: the current one, or this server's disk
   * or RustFS. Null when it was elsewhere.
   * shortcut: switching providers doesn't move files; a copy job would, once there are many.
   */
  async forKind(kind: string): Promise<Storage | null> {
    const { settings, storage } = await active()
    if (kind === settings.kind) return storage
    if (kind === "disk") return diskStorage(MEDIA_DIR)
    if (kind === "rustfs" && rustfs) return rustfsStorage()
    return null
  },

  /** Checks `body` with a test file; a message when it fails, else null. Saves nothing. */
  async test(body: Update): Promise<string | null> {
    const resolved = await resolve(body)
    if ("error" in resolved) return resolved.error
    return check(resolved.settings)
  },

  /** Checks, then saves; a message instead when the check fails, so uploads can't break. */
  async update(body: Update): Promise<string | null> {
    const resolved = await resolve(body)
    if ("error" in resolved) return resolved.error
    const { settings } = resolved
    const failed = await check(settings)
    if (failed) return failed
    const data = {
      ...settings,
      secret: settings.secret ? await seal(settings.secret) : "",
    }
    await prisma.storageSettings.upsert({
      where: { id: ID },
      create: { id: ID, ...data },
      update: data,
    })
    cached = null
    return null
  },

  /** Forgets the settings saved here; the installer's choice applies again. */
  async reset() {
    await prisma.storageSettings.deleteMany({ where: { id: ID } })
    cached = null
  },
}

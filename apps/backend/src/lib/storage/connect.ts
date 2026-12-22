import { join } from "node:path"

import {
  RUSTFS_BUCKET,
  STORAGE_KINDS,
  type StorageKind,
} from "../../api/v1/storage-settings/storage-settings.constant"
import { azureStorage } from "./azure"
import { diskStorage } from "./disk"
import { createBucket, s3Storage } from "./s3"
import type { Storage } from "./storage"
import { uploadcareStorage } from "./uploadcare"

// Builds the storage from its settings. No database here: `vendra check-storage` (the installer's
// Test) runs it with the installer's STORAGE_* alone.

export type Settings = {
  kind: StorageKind
  preset: string
  endpoint: string
  region: string
  bucket: string
  accessKey: string
  secret: string
}

/** The folder `disk` keeps files in: MEDIA_DIR, else .media next to the backend (development). */
export const MEDIA_DIR = process.env.MEDIA_DIR || join(process.cwd(), ".media")

// The built-in RustFS the installer runs next to the backend; null when it doesn't.
export const rustfs = (() => {
  const { RUSTFS_ENDPOINT, RUSTFS_ACCESS_KEY, RUSTFS_SECRET_KEY } = process.env
  if (!RUSTFS_ENDPOINT) return null
  if (!RUSTFS_ACCESS_KEY || !RUSTFS_SECRET_KEY)
    throw new Error(
      "RUSTFS_ACCESS_KEY and RUSTFS_SECRET_KEY must be set with RUSTFS_ENDPOINT"
    )
  return {
    endpoint: RUSTFS_ENDPOINT,
    region: "us-east-1",
    bucket: RUSTFS_BUCKET,
    accessKeyId: RUSTFS_ACCESS_KEY,
    secretAccessKey: RUSTFS_SECRET_KEY,
  }
})()

/**
 * Until the owner picks one on Admin > Storage: what the installer chose (STORAGE_*), else RustFS
 * when it runs, else the disk.
 */
export const installer: Settings = (() => {
  const env = process.env
  const kind = env.STORAGE_KIND || (rustfs ? "rustfs" : "disk")
  if (!STORAGE_KINDS.includes(kind as StorageKind))
    throw new Error(`STORAGE_KIND must be one of ${STORAGE_KINDS.join(", ")}`)
  return {
    kind: kind as StorageKind,
    preset: env.STORAGE_PRESET ?? "",
    endpoint: env.STORAGE_ENDPOINT ?? "",
    region: env.STORAGE_REGION ?? "",
    bucket: env.STORAGE_BUCKET ?? "",
    accessKey: env.STORAGE_ACCESS_KEY ?? "",
    secret: env.STORAGE_SECRET_KEY ?? "",
  }
})()

let bucketReady: Promise<void> | null = null

export function rustfsStorage(): Storage {
  if (!rustfs) throw new Error("RustFS isn't running with this install.")
  const storage = s3Storage(rustfs)
  const ready = () =>
    (bucketReady ??= createBucket(rustfs).catch((error) => {
      bucketReady = null // try again on the next upload
      throw error
    }))
  return {
    ...storage,
    put: async (key, file) => (await ready(), storage.put(key, file)),
  }
}

/** The storage `settings` describe; throws with what's missing. */
export function connect(settings: Settings): Storage {
  const need = (value: string, what: string) => {
    if (!value.trim()) throw new Error(`Enter the ${what}.`)
    return value.trim()
  }
  switch (settings.kind) {
    case "disk":
      return diskStorage(MEDIA_DIR)
    case "rustfs":
      return rustfsStorage()
    case "s3":
      return s3Storage({
        endpoint: settings.endpoint.trim(),
        region: settings.region.trim(),
        bucket: need(settings.bucket, "bucket"),
        accessKeyId: need(settings.accessKey, "access key ID"),
        secretAccessKey: need(settings.secret, "secret access key"),
      })
    case "azure":
      return azureStorage({
        account: need(settings.accessKey, "storage account name"),
        key: need(settings.secret, "account key"),
        container: need(settings.bucket, "container"),
        endpoint: settings.endpoint.trim(),
      })
    case "uploadcare":
      return uploadcareStorage({
        publicKey: need(settings.accessKey, "public key"),
        secretKey: need(settings.secret, "secret key"),
        cdn: settings.endpoint.trim(),
      })
  }
}

const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** Saves a small file, reads it back and deletes it; returns what went wrong, or null. */
export async function check(settings: Settings): Promise<string | null> {
  try {
    const storage = connect(settings)
    const key = `vendra-check/${crypto.randomUUID()}.txt`
    const stored = await storage.put(
      key,
      new Blob(["ok"], { type: "text/plain" })
    )
    // Uploadcare's CDN may not have a new file yet; the delete still checks the secret key.
    if (settings.kind !== "uploadcare") {
      const res = await storage.get(stored)
      if (!res || (await res.text()) !== "ok")
        return "The file saved, but reading it back gave something else."
    }
    await storage.remove(stored)
    return null
  } catch (error) {
    return reason(error)
  }
}

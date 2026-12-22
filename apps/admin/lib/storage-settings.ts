import type { Api } from "@workspace/api"
import {
  providerOf,
  storageSettings,
  type StorageDraft,
} from "@workspace/ui/lib/storage-providers"

/** Admin > Storage: where files go and where that was set. The secret itself never comes back. */
export type StorageSettings = NonNullable<
  Awaited<ReturnType<Api["storageSettings"]["get"]>>["data"]
>

export type StorageSource = StorageSettings["source"]

export type StorageBody = Parameters<Api["storageSettings"]["update"]>[0]

export const draftOf = (settings: StorageSettings): StorageDraft => ({
  preset: providerOf(settings).id,
  endpoint: settings.endpoint,
  region: settings.region,
  bucket: settings.bucket,
  accessKey: settings.accessKey,
  secret: "",
})

/** The request; an empty secret is left out, so the saved one stays. */
export function storageBody(draft: StorageDraft): StorageBody {
  const { secret, ...rest } = storageSettings(draft)
  return { ...rest, secret: secret || undefined }
}

/** Whether an empty secret keeps the saved one: same provider, and a secret is saved. */
export const keepsSecret = (draft: StorageDraft, settings: StorageSettings) =>
  settings.hasSecret && draft.preset === providerOf(settings).id

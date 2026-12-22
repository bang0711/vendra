import type { StorageSource } from "@/lib/storage-settings"

/** The badge on Admin > Storage: where the storage in use was set. */
export const STORAGE_SOURCES: Record<
  StorageSource,
  { label: string; variant: "success-light" | "info-light" }
> = {
  admin: { label: "Set here", variant: "success-light" },
  installer: { label: "From the installer", variant: "info-light" },
}

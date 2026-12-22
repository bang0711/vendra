/** Every kind of storage files can go to. disk and rustfs are on this server. */
export const STORAGE_KINDS = [
  "disk",
  "rustfs",
  "s3",
  "azure",
  "uploadcare",
] as const

export type StorageKind = (typeof STORAGE_KINDS)[number]

/** The bucket the built-in RustFS keeps files in; the backend creates it. */
export const RUSTFS_BUCKET = "vendra"

/** The biggest file an upload may be. */
export const MAX_MEDIA_BYTES = 10 * 1024 * 1024

/** File extensions by type, for the key a file is saved at. */
export const MEDIA_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
}

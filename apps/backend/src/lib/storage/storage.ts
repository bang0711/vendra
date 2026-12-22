/** Where uploaded files are kept. Every kind (disk, S3, Azure, Uploadcare) has the same three calls. */
export type Storage = {
  /** Saves `file` at `key`; returns the key to read it back with (Uploadcare picks its own). */
  put(key: string, file: Blob): Promise<string>
  /** The file, or a redirect to where it's served; null when it isn't there. */
  get(key: string): Promise<Response | null>
  /** Deletes the file; no error when it's already gone. */
  remove(key: string): Promise<void>
}

/** A message for the owner, from a provider's error reply: XML (S3, Azure), JSON or text. */
export async function refused(provider: string, res: Response) {
  const text = (await res.text().catch(() => "")).trim()
  let json: { detail?: unknown } = {}
  try {
    json = JSON.parse(text)
  } catch {}
  const message =
    /<Message>([\s\S]*?)<\/Message>/.exec(text)?.[1] ??
    (typeof json.detail === "string" ? json.detail : null) ??
    (text && text.length <= 200 && !text.startsWith("<") ? text : null)
  return new Error(
    `${provider} said ${res.status}${message ? `: ${message}` : ""}`
  )
}

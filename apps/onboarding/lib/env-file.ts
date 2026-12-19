import "server-only"

import { readFile } from "node:fs/promises"

/** Reads a .env this installer wrote: KEY='value' lines. Missing file: empty. */
export async function readEnv(path: string): Promise<Record<string, string>> {
  const text = await readFile(path, "utf8").catch(() => "")
  const entries = text
    .split("\n")
    .map((line) => /^([A-Z_]+)='(.*)'$/.exec(line))
    .filter((match) => match !== null)
    .map(([, key, value]) => [key, value])
  return Object.fromEntries(entries)
}

/** KEY='value' lines (single quotes: Compose reads them literally, `$` included). */
export function formatEnv(header: string, values: Record<string, string>) {
  const lines = Object.entries(values).map(([k, v]) => `${k}='${v}'`)
  return `${header}\n\n${lines.join("\n")}\n`
}

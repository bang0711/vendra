import { mkdir, rm } from "node:fs/promises"
import { dirname, resolve, sep } from "node:path"

import type { Storage } from "./storage"

/** Files in a folder on this server (MEDIA_DIR; its own volume in a Docker install). */
export function diskStorage(root: string): Storage {
  const base = resolve(root)
  const path = (key: string) => {
    const full = resolve(base, key)
    if (!full.startsWith(base + sep)) throw new Error(`Bad file key: ${key}`)
    return full
  }

  return {
    async put(key, file) {
      const full = path(key)
      await mkdir(dirname(full), { recursive: true })
      await Bun.write(full, file)
      return key
    },
    async get(key) {
      const file = Bun.file(path(key))
      return (await file.exists()) ? new Response(file) : null
    },
    async remove(key) {
      await rm(path(key), { force: true })
    },
  }
}

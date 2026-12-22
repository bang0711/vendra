import { imageType } from "../../../lib/image-type"
import { prisma } from "../../../lib/prisma"
import { API_V1 } from "../../prefix"
import { StorageSettingsService } from "../storage-settings/storage-settings.service"
import { MEDIA_EXTENSIONS } from "./media.constant"

type Row = { id: string; type: string; size: number; name: string }

const view = ({ id, type, size, name }: Row) => ({
  id,
  url: `${API_V1}/media/${id}`,
  type,
  size,
  name,
})

export const MediaService = {
  /**
   * Saves an image to the current storage. `{ invalid }` when it isn't a PNG, JPEG, WebP, GIF, AVIF
   * or SVG image; throws when the storage refuses it.
   */
  async upload(file: File) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const type = imageType(bytes)
    if (!type) return { invalid: true as const }
    const { kind, storage } = await StorageSettingsService.current()
    const id = crypto.randomUUID()
    const key = await storage.put(
      `media/${id}.${MEDIA_EXTENSIONS[type]}`,
      new Blob([bytes], { type })
    )
    const name = file.name.slice(0, 255) || `image.${MEDIA_EXTENSIONS[type]}`
    const row = await prisma.media.create({
      data: { id, kind, key, type, size: bytes.byteLength, name },
    })
    return { media: view(row) }
  },

  /** The file's bytes (or a redirect to them), with its type; null when it's gone. */
  async open(id: string) {
    const row = await prisma.media.findUnique({ where: { id } })
    if (!row) return null
    const storage = await StorageSettingsService.forKind(row.kind)
    const res = storage && (await storage.get(row.key))
    return res && { res, type: row.type }
  },

  /** Deletes the file and its row; false when there was none. */
  async remove(id: string) {
    const row = await prisma.media.findUnique({ where: { id } })
    if (!row) return null
    const storage = await StorageSettingsService.forKind(row.kind)
    await storage?.remove(row.key)
    await prisma.media.delete({ where: { id } })
    return view(row)
  },
}

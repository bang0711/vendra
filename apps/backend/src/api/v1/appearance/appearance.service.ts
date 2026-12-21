import { prisma } from "../../../lib/prisma"
import { API_V1 } from "../../prefix"

const ID = 1

/** The image type, read from the file's first bytes; null for anything else. */
function imageType(bytes: Uint8Array): string | null {
  const ascii = (from: number, to: number) =>
    String.fromCharCode(...bytes.subarray(from, to))
  if (ascii(1, 4) === "PNG" && bytes[0] === 0x89) return "image/png"
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "image/jpeg"
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp"
  const head = new TextDecoder().decode(bytes.subarray(0, 512)).trimStart()
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(head))
    return "image/svg+xml"
  return null
}

const view = (
  row: {
    accent: string | null
    logoType: string | null
    updatedAt: Date
  } | null
) => ({
  accent: row?.accent ?? null,
  logo: row?.logoType
    ? `${API_V1}/appearance/logo?v=${row.updatedAt.getTime()}`
    : null,
})

const select = { accent: true, logoType: true, updatedAt: true } as const

export const AppearanceService = {
  async get() {
    return view(
      await prisma.appearance.findUnique({ where: { id: ID }, select })
    )
  },

  async logo() {
    return prisma.appearance.findUnique({
      where: { id: ID },
      select: { logo: true, logoType: true },
    })
  },

  async setAccent(accent: string | null) {
    const value = accent?.toLowerCase() ?? null
    return view(
      await prisma.appearance.upsert({
        where: { id: ID },
        create: { id: ID, accent: value },
        update: { accent: value },
        select,
      })
    )
  },

  /** `null` when the file isn't a PNG, JPEG, WebP or SVG image. */
  async setLogo(file: File) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const logoType = imageType(bytes)
    if (!logoType) return null
    const data = { logo: bytes, logoType }
    return view(
      await prisma.appearance.upsert({
        where: { id: ID },
        create: { id: ID, ...data },
        update: data,
        select,
      })
    )
  },

  async removeLogo() {
    return view(
      await prisma.appearance.upsert({
        where: { id: ID },
        create: { id: ID },
        update: { logo: null, logoType: null },
        select,
      })
    )
  },
}

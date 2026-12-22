import { imageType } from "../../../lib/image-type"
import { prisma } from "../../../lib/prisma"
import { API_V1 } from "../../prefix"

const ID = 1

const LOGO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
])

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
    if (!logoType || !LOGO_TYPES.has(logoType)) return null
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

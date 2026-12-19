import { Prisma } from "../../../generated/prisma/client"
import { prisma } from "../../../lib/prisma"
import { RESERVED_SLUGS } from "./shop.constant"

const select = { id: true, name: true, slug: true, createdAt: true } as const

export const ShopService = {
  listOwned: (ownerId: string) =>
    prisma.shop.findMany({
      where: { ownerId },
      orderBy: { createdAt: "asc" },
      select,
    }),

  /** The new shop, or `null` when the slug is reserved or already taken. */
  async create(ownerId: string, input: { name: string; slug: string }) {
    if (RESERVED_SLUGS.includes(input.slug)) return null
    try {
      return await prisma.shop.create({
        data: { ownerId, name: input.name.trim(), slug: input.slug },
        select,
      })
    } catch (error) {
      // P2002: unique constraint, i.e. another shop got this slug first.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      )
        return null
      throw error
    }
  },
}

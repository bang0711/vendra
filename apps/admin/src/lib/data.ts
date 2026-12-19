import { cacheTag } from "next/cache"
import { sql } from "./db"
import type { Section } from "./sections"

export type Shop = {
  name: string
  tagline: string
  accentColor: string
  logoImageId: string | null
  sections: Section[]
}

export type Product = {
  id: number
  name: string
  description: string
  priceCents: number
  imageId: string | null
  published: boolean
}

export async function getShop(): Promise<Shop> {
  "use cache"
  cacheTag("shop")
  const [row] = await sql`
    select name, tagline, accent_color, logo_image_id, sections from shop where id = 1`
  return {
    name: row.name,
    tagline: row.tagline,
    accentColor: row.accent_color,
    logoImageId: row.logo_image_id,
    sections: row.sections,
  }
}

const toProduct = (r: Record<string, unknown>) =>
  ({
    id: r.id,
    name: r.name,
    description: r.description,
    priceCents: r.price_cents,
    imageId: r.image_id,
    published: r.published,
  }) as Product

export async function getProducts(publishedOnly: boolean): Promise<Product[]> {
  "use cache"
  cacheTag("shop")
  const rows = await sql`
    select * from products
    where ${publishedOnly ? sql`published` : sql`true`}
    order by position, id`
  return rows.map(toProduct)
}

export async function getProduct(id: number): Promise<Product | null> {
  "use cache"
  cacheTag("shop")
  const [row] = await sql`select * from products where id = ${id}`
  return row ? toProduct(row) : null
}

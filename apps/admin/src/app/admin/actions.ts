"use server"

import { updateTag } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { sql } from "@/lib/db"
import { isAdmin } from "@/lib/auth"
import { parseSections } from "@/lib/sections"

// Actions are reachable by direct POST, so the proxy check alone is not enough.
async function requireAdmin() {
  if (!isAdmin((await headers()).get("authorization")))
    throw new Error("Unauthorized")
}

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"] // no SVG: it can carry scripts
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

/** Saves an uploaded image and returns its id, or null when no file was chosen. */
// shortcut: replaced images stay in the table, add a cleanup query when storage size matters.
async function storeImage(
  file: FormDataEntryValue | null
): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null
  if (!IMAGE_TYPES.includes(file.type))
    throw new Error("Images must be PNG, JPEG, WebP or GIF")
  if (file.size > MAX_IMAGE_BYTES)
    throw new Error("Images must be 2 MB or smaller")
  const data = Buffer.from(await file.arrayBuffer())
  const [row] =
    await sql`insert into images (content_type, data) values (${file.type}, ${data}) returning id`
  return row.id
}

const text = (f: FormData, key: string, max = 2000) =>
  String(f.get(key) ?? "")
    .trim()
    .slice(0, max)

export async function saveBranding(formData: FormData) {
  await requireAdmin()
  const accent = text(formData, "accentColor")
  if (!/^#[0-9a-f]{6}$/i.test(accent)) throw new Error("Invalid accent color")
  const logo = await storeImage(formData.get("logo"))
  await sql`
    update shop set
      name = ${text(formData, "name", 100) || "My Shop"},
      tagline = ${text(formData, "tagline", 200)},
      accent_color = ${accent},
      logo_image_id = coalesce(${logo}::uuid, logo_image_id)
    where id = 1`
  updateTag("shop")
}

export async function saveProduct(formData: FormData) {
  await requireAdmin()
  const name = text(formData, "name", 200)
  const price = Number(formData.get("price"))
  if (!name) throw new Error("Name is required")
  if (!Number.isFinite(price) || price < 0 || price > 1_000_000)
    throw new Error("Invalid price")
  const fields = {
    name,
    description: text(formData, "description"),
    price_cents: Math.round(price * 100),
    published: formData.get("published") === "on",
  }
  const image = await storeImage(formData.get("image"))
  const id = Number(formData.get("id"))

  if (id) {
    await sql`
      update products set ${sql(fields)}, image_id = coalesce(${image}::uuid, image_id)
      where id = ${id}`
  } else {
    await sql`insert into products ${sql({ ...fields, image_id: image })}`
  }
  updateTag("shop")
  if (id) redirect("/admin/products")
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin()
  await sql`delete from products where id = ${Number(formData.get("id"))}`
  updateTag("shop")
  redirect("/admin/products")
}

export async function saveSections(formData: FormData) {
  await requireAdmin()
  const sections = parseSections(String(formData.get("sections")))
  for (const [i, s] of sections.entries()) {
    if (s.type !== "hero") continue
    const image = await storeImage(formData.get(`heroImage-${i}`))
    if (image) s.imageId = image
  }
  await sql`update shop set sections = ${sql.json(sections)} where id = 1`
  updateTag("shop")
}

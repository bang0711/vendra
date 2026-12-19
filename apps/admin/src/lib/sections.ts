export type Section =
  | { type: "hero"; heading: string; subheading: string; imageId?: string }
  | { type: "products"; title: string }
  | { type: "text"; body: string }

export const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const str = (v: unknown, max = 2000) =>
  typeof v === "string" ? v.slice(0, max) : ""

/** Validates page-builder input from the browser: keeps known section types and fields only. */
export function parseSections(json: string): Section[] {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new Error("Invalid sections JSON")
  }
  if (!Array.isArray(raw)) throw new Error("Sections must be an array")

  return raw.slice(0, 50).flatMap((s): Section[] => {
    if (typeof s !== "object" || s === null) return []
    const o = s as Record<string, unknown>
    if (o.type === "hero") {
      const hero: Section = {
        type: "hero",
        heading: str(o.heading, 200),
        subheading: str(o.subheading, 500),
      }
      if (typeof o.imageId === "string" && UUID.test(o.imageId))
        hero.imageId = o.imageId
      return [hero]
    }
    if (o.type === "products")
      return [{ type: "products", title: str(o.title, 200) }]
    if (o.type === "text") return [{ type: "text", body: str(o.body) }]
    return []
  })
}

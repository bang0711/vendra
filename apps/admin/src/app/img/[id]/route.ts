import { sql } from "@/lib/db"
import { UUID } from "@/lib/sections"

export async function GET(_request: Request, ctx: RouteContext<"/img/[id]">) {
  const { id } = await ctx.params
  if (!UUID.test(id)) return new Response("Not found", { status: 404 })
  const [row] =
    await sql`select content_type, data from images where id = ${id}`
  if (!row) return new Response("Not found", { status: 404 })
  return new Response(row.data, {
    headers: {
      "Content-Type": row.content_type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}

import { createApi } from "@workspace/api"

const url = process.env.NEXT_PUBLIC_API_URL
if (!url) throw new Error("NEXT_PUBLIC_API_URL is not set (see .env.example)")

/**
 * The backend, typed: `await api.health.check()` → `{ data, error, status }`.
 * Works in client and server components alike. In the browser the cookie goes along
 * by itself; on the server nothing sends it, so we forward the current request's.
 */
export const api = createApi(url, async () => {
  if (typeof window !== "undefined") return
  // Imported here so client bundles never load the server-only module.
  const { cookies } = await import("next/headers")
  const cookie = (await cookies()).toString()
  return cookie ? { cookie } : undefined
})

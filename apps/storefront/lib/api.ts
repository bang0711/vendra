import { createApi } from "@workspace/api"

// Server: API_URL, the backend's address as this server reaches it (read at runtime).
// Browser: NEXT_PUBLIC_API_URL in development, where the backend has its own port; in production
// it's unset and the reverse proxy serves the API on this same origin, under /api.
const url =
  typeof window === "undefined"
    ? (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL)
    : (process.env.NEXT_PUBLIC_API_URL ?? window.location.origin)
if (!url) throw new Error("API_URL is not set (see .env.example)")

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

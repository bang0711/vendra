import { Elysia } from "elysia"

import { AUTH_BASE_PATH } from "../api/prefix"

const WINDOW_MS = 60_000
const MAX_REQUESTS = 100

/**
 * The caller's IP. From the socket by default: clients can't fake it, unlike X-Forwarded-For.
 * With TRUST_PROXY=true (the API sits behind our own reverse proxy, which sees the real caller),
 * the last X-Forwarded-For entry: the one that proxy added. Only set it when nothing can reach
 * the API except through that proxy.
 */
// Just the part of Bun's server we use; no "bun" import, so the frontends can typecheck this file.
type IPSource = {
  requestIP(request: Request): { address: string } | null
} | null

export function clientIp(server: IPSource, request: Request) {
  if (process.env.TRUST_PROXY === "true") {
    const forwarded = request.headers
      .get("x-forwarded-for")
      ?.split(",")
      .at(-1)
      ?.trim()
    if (forwarded) return forwarded
  }

  return server?.requestIP(request)?.address ?? "unknown"
}

/** Request count per IP in the current fixed window. */
const hits = new Map<string, { count: number; resetAt: number }>()

// Drop finished windows so the map only holds callers seen in the last minute.
setInterval(() => {
  const now = Date.now()

  for (const [ip, hit] of hits) if (hit.resetAt <= now) hits.delete(ip)
}, WINDOW_MS).unref()

/**
 * 100 requests per minute per IP on every route, checked in onRequest: the first
 * lifecycle event, so a limited caller is turned away before routing, body parsing and
 * validation, and 404s and bad bodies count too. Auth routes are skipped: Better Auth
 * limits those itself, with stricter rules for sign-in and sign-up.
 * shortcut: in-memory and per process, use a shared store (Redis) once the API runs on >1 instance.
 */
export const rateLimiter = new Elysia({ name: "rate-limit" }).onRequest(
  ({ request, server, set, status }) => {
    if (new URL(request.url).pathname.startsWith(AUTH_BASE_PATH)) return

    const now = Date.now()
    const ip = clientIp(server, request)
    let hit = hits.get(ip)

    if (!hit || hit.resetAt <= now) {
      hit = { count: 0, resetAt: now + WINDOW_MS }
      hits.set(ip, hit)
    }

    hit.count++

    const reset = String(Math.ceil((hit.resetAt - now) / 1000))

    set.headers["ratelimit-limit"] = String(MAX_REQUESTS)
    set.headers["ratelimit-remaining"] = String(
      Math.max(MAX_REQUESTS - hit.count, 0)
    )
    set.headers["ratelimit-reset"] = reset

    if (hit.count > MAX_REQUESTS) {
      set.headers["retry-after"] = reset

      return status(429, "Too many requests. Try again shortly.")
    }
  }
)

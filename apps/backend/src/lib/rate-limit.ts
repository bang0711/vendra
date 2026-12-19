import { rateLimit } from "elysia-rate-limit"

import { AUTH_BASE_PATH } from "./auth"

/**
 * The caller's IP, from the socket (clients can't fake it, unlike X-Forwarded-For).
 * shortcut: behind a reverse proxy this is the proxy's IP, so every caller would share
 * one limit; read the proxy-set X-Forwarded-For here when deploying behind one.
 */
// Just the part of Bun's server we use; no "bun" import, so the frontends can typecheck this file.
type IPSource = {
  requestIP(request: Request): { address: string } | null
} | null

export const clientIp = (server: IPSource, request: Request) =>
  server?.requestIP(request)?.address ?? "unknown"

/**
 * 100 requests per minute per IP on every route. Auth routes are skipped: Better Auth
 * limits those itself, with stricter rules for sign-in and sign-up.
 * shortcut: in-memory and per process, use a shared store (Redis) once the API runs on >1 instance.
 */
export const rateLimiter = rateLimit({
  duration: 60_000,
  max: 100,
  generator: (request, server) => clientIp(server, request),
  skip: (request) => new URL(request.url).pathname.startsWith(AUTH_BASE_PATH),
})

import { Elysia } from "elysia"

import { auth, CLIENT_IP_HEADER } from "../../../lib/auth"
import { clientIp } from "../../../lib/rate-limit"

// Better Auth serves everything under /api/v1/auth itself (basePath in lib/auth.ts);
// its endpoints are added to the docs from lib/auth.ts, so this route stays hidden.
export const authController = new Elysia({ prefix: "/auth" }).all(
  "/*",
  ({ request, server }) => {
    // Better Auth only sees headers, so hand it the real IP for its rate limit.
    // `set` overwrites any value the client sent.
    const headers = new Headers(request.headers)
    headers.set(CLIENT_IP_HEADER, clientIp(server, request))
    return auth.handler(new Request(request, { headers }))
  },
  { parse: "none", detail: { hide: true } }
)

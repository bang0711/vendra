import { treaty } from "@elysiajs/eden"

import type { App } from "backend"

/** Runs before every request; its result is sent as extra headers. */
export type HeadersGetter = () =>
  | Record<string, string>
  | undefined
  | Promise<Record<string, string> | undefined>

/**
 * Typed client for the backend. Request and response types come from the backend's
 * routes (Eden Treaty), so a changed route breaks the frontend's typecheck, not prod.
 *
 * One key per backend service, mirroring apps/backend/src/api/v1/<name>:
 *   api.health.check()  ·  later: api.auth.login(), api.product.create(), ...
 * Every call resolves to `{ data, error, status }` instead of throwing.
 *
 * In the browser the session cookie goes along by itself (`credentials: "include"`).
 * On a server (Next.js server components, actions, route handlers) nothing sends it,
 * so pass `headers` that forward the incoming request's cookie.
 */
export function createApi(baseURL: string, headers?: HeadersGetter) {
  const v1 = treaty<App>(baseURL, {
    fetch: { credentials: "include" },
    headers: headers ? () => headers() : undefined,
  }).api.v1

  return {
    health: {
      check: () => v1.health.get(),
    },
  }
}

export type Api = ReturnType<typeof createApi>

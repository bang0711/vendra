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
 *   api.health.check()  ·  api.user.me()  ·  api.shop.create()  ·  later: api.product.create(), ...
 * Sign-in/sign-up/sign-out go through Better Auth's own client, not this one.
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
    user: {
      /** The signed-in user; `status` 401 without a session. */
      me: () => v1.user.me.get(),
    },
    signInSettings: {
      /** App name and the sign-in methods on offer; public, no session needed. */
      public: () => v1["sign-in-settings"].public.get(),
      get: () => v1["sign-in-settings"].get(),
      /** `status` 422 when no sign-in method would be left on. */
      update: (body: Parameters<(typeof v1)["sign-in-settings"]["put"]>[0]) =>
        v1["sign-in-settings"].put(body),
      /** Saves a provider's keys; leave out `clientSecret` to keep the stored one. */
      saveProvider: (
        id: Parameters<(typeof v1)["sign-in-settings"]["providers"]>[0]["id"],
        body: Parameters<
          ReturnType<(typeof v1)["sign-in-settings"]["providers"]>["put"]
        >[0]
      ) => v1["sign-in-settings"].providers({ id }).put(body),
      /** Forgets keys saved in admin; .env keys, if any, apply again. */
      removeProvider: (
        id: Parameters<(typeof v1)["sign-in-settings"]["providers"]>[0]["id"]
      ) => v1["sign-in-settings"].providers({ id }).delete(),
    },
    shop: {
      /** Shops the signed-in user owns, oldest first. */
      list: () => v1.shop.get(),
      /** `status` 409 when the slug is reserved or taken. */
      create: (body: Parameters<typeof v1.shop.post>[0]) => v1.shop.post(body),
    },
  }
}

export type Api = ReturnType<typeof createApi>

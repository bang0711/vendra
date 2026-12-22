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
    appearance: {
      /** The admin's accent color and logo path; public, no session needed. */
      get: () => v1.appearance.get(),
      /** `accent` "#rrggbb", or null for the theme's own color. */
      setAccent: (accent: string | null) => v1.appearance.put({ accent }),
      /** `status` 422 unless it's a PNG, JPEG, WebP or SVG image. */
      setLogo: (file: File) => v1.appearance.logo.put({ file }),
      removeLogo: () => v1.appearance.logo.delete(),
    },
    health: {
      check: () => v1.health.get(),
    },
    user: {
      /** The signed-in user; `status` 401 without a session. */
      me: () => v1.user.me.get(),
      /** Everyone with an account; owner only. */
      list: () => v1.user.get(),
      /** Adds an account with a password; `status` 409 when the email has one. */
      create: (body: Parameters<typeof v1.user.post>[0]) => v1.user.post(body),
    },
    signInSettings: {
      /** App name and the sign-in methods on offer; public, no session needed. */
      public: () => v1["sign-in-settings"].public.get(),
      get: () => v1["sign-in-settings"].get(),
      /** `status` 422 when no sign-in method would be left on. */
      update: (body: Parameters<(typeof v1)["sign-in-settings"]["put"]>[0]) =>
        v1["sign-in-settings"].put(body),
      /** Replaces the allowlist (who may get an account); Admin > Team saves it on its own. */
      setAllowlist: (allowlist: string[]) =>
        v1["sign-in-settings"].allowlist.put({ allowlist }),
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
    audit: {
      /** One page of the audit log, newest first; owner only. */
      list: (
        query: NonNullable<Parameters<typeof v1.audit.get>[0]>["query"] = {}
      ) => v1.audit.get({ query }),
    },
    database: {
      /** The database Vendra runs on, without its password; owner only. */
      get: () => v1.database.get(),
      /** `status` 422 when it can't connect, or it's the database in use. */
      check: (body: Parameters<typeof v1.database.check.post>[0]) =>
        v1.database.check.post(body),
      /** Starts copying the shop there in the background (`status` 202 with the job); 403
       * for a wrong password, 409 while another copy runs. */
      copy: (body: Parameters<typeof v1.database.copy.post>[0]) =>
        v1.database.copy.post(body),
      /** The copy running now, or the last one; `job` null before any. */
      copyJob: () => v1.database.copy.get(),
      /** Stops the running copy; `status` 409 when none runs. */
      cancelCopy: () => v1.database.copy.cancel.post(),
      /** Switches to the database of the last finished copy and restarts the backend (`status`
       * 202); 403 for a wrong password, 409 when the shop changed since the copy. */
      switch: (body: Parameters<typeof v1.database.switch.post>[0]) =>
        v1.database.switch.post(body),
    },
    job: {
      /** Jobs, newest first, a page at a time (20 by default), with the count per state; owner only. */
      list: (
        query: NonNullable<Parameters<typeof v1.job.get>[0]>["query"] = {}
      ) => v1.job.get({ query }),
      /** `status` 409 when it finished or runs in another backend process. */
      cancel: (id: string) => v1.job({ id }).cancel.post(),
      /** One job and the last lines of its log; `status` 404 when there's none. */
      get: (id: string) => v1.job({ id }).get(),
      /** Runs a failed or cancelled job again; `status` 409 when it can't. */
      retry: (id: string) => v1.job({ id }).retry.post(),
      /** Runs every failed job again; says how many went back in the queue. */
      retryFailed: () => v1.job["retry-failed"].post(),
    },
    storageSettings: {
      /** Where uploaded files are kept, and where that was set; owner only. */
      get: () => v1["storage-settings"].get(),
      /** `status` 422 with the reason when the test file can't be saved and read back. */
      update: (body: Parameters<(typeof v1)["storage-settings"]["put"]>[0]) =>
        v1["storage-settings"].put(body),
      /** Forgets what admin saved; the installer's storage (RustFS or disk) applies again. */
      reset: () => v1["storage-settings"].delete(),
      /** Saves, reads and deletes a test file with these settings, unsaved. */
      test: (
        body: Parameters<(typeof v1)["storage-settings"]["test"]["post"]>[0]
      ) => v1["storage-settings"].test.post(body),
    },
    media: {
      /** Uploads an image to the current storage; owner only. `status` 422 when it isn't one. */
      upload: (file: File) => v1.media.post({ file }),
      remove: (id: string) => v1.media({ id }).delete(),
    },
    emailSettings: {
      /** The SMTP server sign-in emails go through, and where it was set; owner only. */
      get: () => v1["email-settings"].get(),
      /** `status` 422 with the server's answer when the login doesn't work. */
      update: (body: Parameters<(typeof v1)["email-settings"]["put"]>[0]) =>
        v1["email-settings"].put(body),
      /** Forgets what admin saved; the installer's settings apply again. */
      reset: () => v1["email-settings"].delete(),
      /** Emails the signed-in owner through these settings, unsaved; `status` 502 when the
       * server refuses. */
      test: (
        body: Parameters<(typeof v1)["email-settings"]["test"]["post"]>[0]
      ) => v1["email-settings"].test.post(body),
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

import type { Api } from "@workspace/api"

type Data<T extends (...args: never[]) => Promise<{ data: unknown }>> =
  NonNullable<Awaited<ReturnType<T>>["data"]>

/** Everything Admin > Sign-in edits, as the backend returns it. */
export type SignInSettings = Data<Api["signInSettings"]["get"]>

/** What the sign-in page needs: the app's name and the methods on offer. */
export type PublicSignInSettings = Data<Api["signInSettings"]["public"]>

/** A social provider as admin sees it: switch, keys' source, redirect URI. */
export type SocialProvider = SignInSettings["providers"][number]

export type SocialProviderId = SocialProvider["id"]

/** The name used when nobody changed it; with it, the sign-in page shows the Vendra logo. */
export const DEFAULT_APP_NAME = "Vendra"

/** Mirrors the backend's check: an email ("ann@acme.com") or a domain ("@acme.com"). */
export const ALLOWLIST_ENTRY = /^([^@\s]+)?@[^@\s]+\.[^@\s]+$/

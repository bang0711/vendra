import { t, type Static } from "elysia"

import type { SocialProviderId } from "../../../lib/social-providers"
import {
  ALLOWLIST_ENTRY_PATTERN,
  MAX_ALLOWLIST_ENTRIES,
} from "./sign-in-settings.constant"

// Not t.UnionEnum: on a listening server Elysia 1.4.33 crashes applying it to route params.
const providerId = t.Union([
  t.Literal("google"),
  t.Literal("github"),
  t.Literal("microsoft"),
  t.Literal("facebook"),
  t.Literal("discord"),
])

// Fails to compile when the list above and SOCIAL_PROVIDER_IDS drift apart.
type ProviderId = Static<typeof providerId>
const sameIds: [ProviderId, SocialProviderId] extends [
  SocialProviderId,
  ProviderId,
]
  ? true
  : never = true
void sameIds

const appName = t.String({ minLength: 1, maxLength: 60, pattern: "\\S" })

const signUpMode = t.Union([t.Literal("PUBLIC"), t.Literal("RESTRICTED")])

const allowlist = t.Array(
  t.String({ pattern: ALLOWLIST_ENTRY_PATTERN, maxLength: 254 }),
  { maxItems: MAX_ALLOWLIST_ENTRIES }
)

const provider = t.Object({
  id: providerId,
  enabled: t.Boolean(),
  /** Has a client ID and secret; it can only be offered when true. */
  configured: t.Boolean(),
  clientId: t.Nullable(t.String()),
  /** To register in the provider's console as the OAuth callback URL. */
  redirectUri: t.String(),
})

export const SignInSettingsModel = {
  providerId: t.Object({ id: providerId }),
  /** What the sign-in page needs; public. */
  public: t.Object({
    appName: t.String(),
    password: t.Boolean(),
    emailCode: t.Boolean(),
    magicLink: t.Boolean(),
    /** Switched on and configured, in display order. */
    social: t.Array(providerId),
    hasOwner: t.Boolean(),
  }),
  settings: t.Object({
    appName: t.String(),
    password: t.Boolean(),
    emailCode: t.Boolean(),
    magicLink: t.Boolean(),
    signUpMode,
    allowlist,
    providers: t.Array(provider),
  }),
  update: t.Object({
    appName,
    password: t.Boolean(),
    emailCode: t.Boolean(),
    magicLink: t.Boolean(),
    signUpMode,
    allowlist,
    enabledProviders: t.Array(providerId, { uniqueItems: true }),
  }),
  provider,
  credentials: t.Object({
    clientId: t.String({ minLength: 1, maxLength: 500, pattern: "\\S" }),
    /** Leave out to keep the stored secret. */
    clientSecret: t.Optional(t.String({ minLength: 1, maxLength: 2000 })),
  }),
  invalid: t.Object({ message: t.String() }),
}

/** Social sign-in providers admin can switch on. Ids are Better Auth's provider ids. */
export const SOCIAL_PROVIDER_IDS = [
  "google",
  "github",
  "microsoft",
  "facebook",
  "discord",
] as const

export type SocialProviderId = (typeof SOCIAL_PROVIDER_IDS)[number]

export type Credentials = { clientId: string; clientSecret: string }

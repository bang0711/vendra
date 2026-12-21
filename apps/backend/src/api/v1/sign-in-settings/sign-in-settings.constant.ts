/** An email ("ann@acme.com") or a whole domain ("@acme.com"). */
export const ALLOWLIST_ENTRY_PATTERN = "^([^@\\s]+)?@[^@\\s]+\\.[^@\\s]+$"

export const MAX_ALLOWLIST_ENTRIES = 500

export const DEFAULT_APP_NAME = "Vendra"

/** Error codes the admin app turns into friendly text. */
export const SIGN_IN_ERROR = {
  methodDisabled: "METHOD_DISABLED",
  signUpRestricted: "SIGN_UP_RESTRICTED",
  emailTooSoon: "EMAIL_TOO_SOON",
} as const

/** The wait between two sign-in emails (code or link) to one address; admin counts it down. */
export const EMAIL_COOLDOWN_SECONDS = 60

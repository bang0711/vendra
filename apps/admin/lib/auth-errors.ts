// Friendly text for Better Auth error codes: from /sign-in?error=<CODE> after a failed magic
// link or Google sign-in, and from the `error.code` of client calls.
const MESSAGES: Record<string, string> = {
  INVALID_TOKEN:
    "That sign-in link is invalid or was already used. Request a new one.",
  EXPIRED_TOKEN: "That sign-in link has expired. Request a new one.",
  access_denied: "Google sign-in was cancelled.",
  INVALID_OTP: "That code isn't right. Check the email and try again.",
  OTP_EXPIRED: "That code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many tries. Send a new code.",
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match.",
  INVALID_PASSWORD: "That password isn't right.",
  USER_ALREADY_EXISTS:
    "There's already an account with this email. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "There's already an account with this email. Sign in instead.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Use at most 128 characters.",
  METHOD_DISABLED: "This sign-in method is turned off. Use another one.",
  EMAIL_TOO_SOON: "We just sent one. Wait a minute before asking for another.",
  SIGN_UP_RESTRICTED:
    "This email doesn't have access. Ask the shop's owner to add it.",
}

/** `fallback` is used for codes without friendly text; it defaults to a generic message. */
export function authErrorMessage(
  code?: string,
  fallback = "Sign-in didn't complete. Try again."
) {
  if (!code) return null
  return MESSAGES[code] ?? fallback
}

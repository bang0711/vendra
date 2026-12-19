import { authClient } from "./auth-client"

export type PasswordlessMethod = "link" | "code"

/** A sign-in email that went out: which kind, and to whom. */
export type SentEmail = { method: PasswordlessMethod; email: string }

/** Emails a magic link or a one-time code; used for the first send and for "Resend". */
export function sendSignInEmail({ method, email }: SentEmail) {
  if (method === "code")
    return authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" })
  const { origin } = window.location
  return authClient.signIn.magicLink({
    email,
    callbackURL: `${origin}/`,
    errorCallbackURL: `${origin}/sign-in`,
  })
}

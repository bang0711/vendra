import type { PublicSignInSettings } from "@/lib/sign-in-settings"

import { SubmitButton } from "./submit-button"

/** A way to sign in from the email form; each button submits it with its `value`. */
export type EmailSignInMethod = "password" | "code" | "link"

const LABELS: Record<EmailSignInMethod, { main: string; other: string }> = {
  password: { main: "Sign in", other: "Sign in with password instead" },
  code: { main: "Continue with email", other: "Email me a code instead" },
  link: {
    main: "Email me a sign-in link",
    other: "Email me a sign-in link instead",
  },
}

/** The email form's methods that are on, in this order; the first is the main one. */
export function emailMethods(settings: PublicSignInSettings) {
  const on = {
    password: settings.password,
    code: settings.emailCode,
    link: settings.magicLink,
  }
  return (Object.keys(on) as EmailSignInMethod[]).filter((m) => on[m])
}

/**
 * The main method as a full button, the others as links under it. The first button is the one
 * Enter presses.
 */
export function SignInButtons({
  settings,
  pending,
}: {
  settings: PublicSignInSettings
  /** The method currently running, if any. */
  pending: EmailSignInMethod | null
}) {
  return (
    <div className="flex flex-col gap-2">
      {emailMethods(settings).map((method, i) => (
        <SubmitButton
          key={method}
          name="method"
          value={method}
          variant={i === 0 ? "default" : "link"}
          pending={pending === method}
          disabled={pending !== null}
        >
          {i === 0 ? LABELS[method].main : LABELS[method].other}
        </SubmitButton>
      ))}
    </div>
  )
}

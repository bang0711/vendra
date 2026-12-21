import { EMAIL_METHODS, type EmailMethod } from "@/config/sign-in-methods"
import type { PublicSignInSettings } from "@/lib/sign-in-settings"

import { OrDivider } from "./or-divider"
import { SubmitButton } from "./submit-button"

/** A way to sign in from the email form; each button submits it with its `value`. */
export type EmailSignInMethod = "password" | "code" | "link"

// `other`: under the "or", where the icon already says which method it is.
const LABELS: Record<EmailSignInMethod, { main: string; other: string }> = {
  password: { main: "Sign in", other: "Use password" },
  code: { main: "Continue with email", other: "Email a code" },
  link: { main: "Email me a sign-in link", other: "Email a link" },
}

// The same icons as Admin > Sign-in's switches.
const SETTING: Record<EmailSignInMethod, EmailMethod> = {
  password: "password",
  code: "emailCode",
  link: "magicLink",
}
const iconOf = (method: EmailSignInMethod) =>
  EMAIL_METHODS.find((m) => m.key === SETTING[method])!.icon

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
 * The main method as a filled button; the others, after an "or", as outline buttons with their
 * icon. The first button is the one Enter presses.
 */
export function SignInButtons({
  settings,
  pending,
}: {
  settings: PublicSignInSettings
  /** The method currently running, if any. */
  pending: EmailSignInMethod | null
}) {
  const [main, ...others] = emailMethods(settings)
  if (!main) return null

  return (
    <div className="flex flex-col gap-4">
      <SubmitButton
        name="method"
        value={main}
        pending={pending === main}
        disabled={pending !== null}
      >
        {LABELS[main].main}
      </SubmitButton>

      {others.length > 0 && <OrDivider />}

      {others.length > 0 && (
        <div className="flex flex-col gap-2">
          {others.map((method) => {
            const Icon = iconOf(method)
            return (
              <SubmitButton
                key={method}
                name="method"
                value={method}
                variant="outline"
                pending={pending === method}
                disabled={pending !== null}
              >
                {pending !== method && <Icon aria-hidden="true" />}

                {LABELS[method].other}
              </SubmitButton>
            )
          })}
        </div>
      )}
    </div>
  )
}

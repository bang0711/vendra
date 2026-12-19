"use client"

import { useState, type FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import { useAfterSignIn } from "@/hooks/use-after-sign-in"
import { useAuthAction } from "@/hooks/use-auth-action"
import { authClient } from "@/lib/auth-client"
import { sendSignInEmail, type SentEmail } from "@/lib/sign-in-email"
import type { PublicSignInSettings } from "@/lib/sign-in-settings"

import { EmailField } from "./email-field"
import { FormError } from "./form-error"
import { PasswordField } from "./password-field"
import {
  emailMethods,
  SignInButtons,
  type EmailSignInMethod,
} from "./sign-in-buttons"

/** Email sign-in: with a password, or by an emailed code or link (then `onSent`). */
export function SignInForm({
  settings,
  onSent,
}: {
  settings: PublicSignInSettings
  onSent: (sent: SentEmail) => void
}) {
  const { error, run } = useAuthAction()
  const afterSignIn = useAfterSignIn()
  const [running, setRunning] = useState<EmailSignInMethod | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(
      event.currentTarget,
      (event.nativeEvent as SubmitEvent).submitter
    )
    const method =
      (form.get("method") as EmailSignInMethod | null) ??
      emailMethods(settings)[0]!
    const email = String(form.get("email"))
    const password = String(form.get("password") ?? "")

    setRunning(method)
    if (method === "password") {
      const ok = await run(async () =>
        password
          ? authClient.signIn.email({ email, password })
          : { error: { message: "Enter your password." } }
      )
      if (ok) afterSignIn()
    } else {
      const sent: SentEmail = { method, email }
      if (await run(() => sendSignInEmail(sent))) onSent(sent)
    }
    setRunning(null)
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <EmailField />

        {settings.password && <PasswordField />}

        <FormError message={error} />

        <SignInButtons settings={settings} pending={running} />
      </FieldGroup>
    </form>
  )
}

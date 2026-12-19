"use client"

import type { FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import { useAfterSignIn } from "@/hooks/use-after-sign-in"
import { useAuthAction } from "@/hooks/use-auth-action"
import { authClient } from "@/lib/auth-client"

import { EmailField } from "./email-field"
import { FormError } from "./form-error"
import { PasswordField } from "./password-field"
import { SubmitButton } from "./submit-button"

/** Creates an account with email and password, then signs straight in. */
export function SignUpForm() {
  const { pending, error, run } = useAuthAction()
  const afterSignIn = useAfterSignIn()

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email"))
    const ok = await run(() =>
      authClient.signUp.email({
        email,
        password: String(form.get("password")),
        // Better Auth needs a name; the part before @ until the person sets their own.
        name: email.split("@")[0] ?? email,
      })
    )
    if (ok) afterSignIn()
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <EmailField />

        <PasswordField isNew />

        <FormError message={error} />

        <SubmitButton pending={pending}>Create account</SubmitButton>
      </FieldGroup>
    </form>
  )
}

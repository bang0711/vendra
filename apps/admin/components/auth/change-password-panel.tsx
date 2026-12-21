"use client"

import type { FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import { useAfterSignIn } from "@/hooks/use-after-sign-in"
import { useAuthAction } from "@/hooks/use-auth-action"
import { authClient } from "@/lib/auth-client"

import { AuthPanel } from "./auth-panel"
import { FormError } from "./form-error"
import { PasswordField } from "./password-field"
import { SubmitButton } from "./submit-button"

/** Replaces the password the owner set; the flag clears on the backend, then the dashboard opens. */
export function ChangePasswordPanel() {
  const { pending, error, run } = useAuthAction()
  const afterSignIn = useAfterSignIn()

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const currentPassword = String(form.get("password"))
    const newPassword = String(form.get("newPassword"))
    const ok = await run(async () =>
      newPassword === currentPassword
        ? { error: { message: "Choose a password different from this one." } }
        : authClient.changePassword({
            currentPassword,
            newPassword,
            revokeOtherSessions: true,
          })
    )
    if (ok) afterSignIn()
  }

  return (
    <AuthPanel
      title="Choose your password"
      description="Your account was set up with a temporary password. Replace it to continue."
    >
      <form onSubmit={onSubmit}>
        <FieldGroup>
          <PasswordField label="Temporary password" required />

          <PasswordField
            id="new-password"
            name="newPassword"
            label="New password"
            isNew
          />

          <FormError message={error} />

          <SubmitButton pending={pending}>Save and continue</SubmitButton>
        </FieldGroup>
      </form>
    </AuthPanel>
  )
}

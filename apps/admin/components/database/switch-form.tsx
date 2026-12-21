"use client"

import { ArrowRightLeft } from "lucide-react"
import type { FormEvent } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"

import { FormError } from "@/components/auth/form-error"
import { PasswordField } from "@/components/auth/password-field"

/**
 * The owner's password, and the new database's URL when this page no longer has it (it was
 * reloaded since the copy); then Switch and restart.
 */
export function SwitchForm({
  target,
  knownUrl,
  pending,
  error,
  onSwitch,
}: {
  target: string
  knownUrl: string
  pending: boolean
  error: string | null
  onSwitch: (url: string, password: string) => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSwitch(
      knownUrl || String(form.get("url")).trim(),
      String(form.get("password"))
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {!knownUrl && (
        <Field>
          <FieldLabel htmlFor="switch-url">New database URL</FieldLabel>

          {/* Hidden like a password: it holds one. */}
          <Input
            id="switch-url"
            name="url"
            type="password"
            autoComplete="off"
            spellCheck={false}
            required
          />

          <FieldDescription>{`The one the shop was copied to: ${target}.`}</FieldDescription>
        </Field>
      )}

      {/* A password is short: a full-width field reads as a URL or a note. */}
      <div className="flex max-w-sm flex-col gap-2">
        <PasswordField id="switch-password" label="Your password" required />

        <p className="text-xs text-muted-foreground">
          Vendra turns away changes for a moment, brings the copy up to date,
          and restarts on it. Everyone stays signed in.
        </p>
      </div>

      <FormError message={error} />

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Spinner aria-hidden="true" />
          ) : (
            <ArrowRightLeft aria-hidden="true" />
          )}
          Switch and restart
        </Button>
      </div>
    </form>
  )
}

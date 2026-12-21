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
 * The owner's password, then Switch and restart. The server knows the new database from the copy;
 * `askUrl` only for a copy that didn't keep its URL, when this page doesn't have it either.
 */
export function SwitchForm({
  target,
  askUrl,
  pending,
  error,
  onSwitch,
}: {
  target: string
  askUrl: boolean
  pending: boolean
  error: string | null
  /** `url`: the one entered, when asked. */
  onSwitch: (password: string, url?: string) => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSwitch(
      String(form.get("password")),
      askUrl ? String(form.get("url")).trim() : undefined
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {askUrl && (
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

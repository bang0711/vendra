"use client"

import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { CredentialField } from "@workspace/ui/components/credential-field"
import { FieldGroup, FieldSeparator } from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"

import { FormError } from "@/components/auth/form-error"
import {
  presetById,
  SMTP_PRESETS,
  type SmtpPresetId,
} from "@/config/smtp-presets"
import { api } from "@/lib/api"
import type { EmailSettings } from "@/lib/email-settings"
import {
  draftOf,
  keepsPassword,
  smtpBody,
  type SmtpDraft,
} from "@/lib/smtp-form"

import { EmailOffNotice } from "./email-off-notice"
import { EmailSourceBadge } from "./email-source-badge"
import { SendTestButton } from "./send-test-button"
import { SmtpCredentialFields } from "./smtp-credential-fields"
import { SmtpPresetField } from "./smtp-preset-field"

type Result = { data: EmailSettings | null; error: { value: unknown } | null }

/**
 * Admin > Email: pick a provider (or Custom SMTP), enter its credentials, try them with a test
 * email, then save. Saving checks the login first.
 */
export function EmailSettingsForm({ initial }: { initial: EmailSettings }) {
  const [settings, setSettings] = useState(initial)
  const [draft, setDraft] = useState(() => draftOf(initial))
  const [pending, setPending] = useState<"save" | "reset" | null>(null)
  const [error, setError] = useState<string | null>(null)

  const preset = presetById(draft.preset)
  const keepPassword = keepsPassword(draft, settings)
  const body = smtpBody(draft)

  const update = (patch: Partial<SmtpDraft>) =>
    setDraft((d) => ({ ...d, ...patch }))

  function choosePreset(id: SmtpPresetId) {
    const saved = draftOf(settings)
    // Back to the saved provider: its values again. Another one: fresh credentials.
    setDraft(
      id === saved.preset
        ? { ...saved, from: draft.from }
        : {
            ...saved,
            preset: id,
            host: "",
            port: "587",
            choice: presetById(id).hosts?.[0]?.host ?? "",
            region: "",
            user: "",
            from: draft.from,
          }
    )
  }

  async function send(kind: "save" | "reset", call: () => Promise<Result>) {
    setPending(kind)
    setError(null)
    try {
      const { data, error } = await call()
      if (!data) {
        const value = error?.value as { message?: string } | undefined
        setError(value?.message ?? "Couldn't save. Try again.")
        return
      }
      setSettings(data)
      setDraft(draftOf(data))
      toast.success(
        kind === "save"
          ? "Email settings saved"
          : "Using the installer's email settings"
      )
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(null)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send("save", () => api.emailSettings.update(body))
  }

  return (
    <div className="flex flex-col gap-6">
      {settings.source === "off" && <EmailOffNotice />}

      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            {/* The badge beside the title, not in CardAction, so a phone keeps the
                description's full width. */}
            <CardTitle className="flex flex-wrap items-center gap-2">
              Email provider
              <EmailSourceBadge source={settings.source} />
            </CardTitle>

            <CardDescription>
              Sign-in codes and links go out through it. Pick yours and enter
              its credentials, or use Custom SMTP for any other server.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup>
              <SmtpPresetField
                presets={SMTP_PRESETS}
                value={draft.preset}
                onValueChange={choosePreset}
              />

              <FieldSeparator />

              <SmtpCredentialFields
                preset={preset}
                draft={draft}
                onChange={update}
                keepPassword={keepPassword}
              />

              <CredentialField
                id="smtp-from"
                field={{
                  label: "From",
                  placeholder: '"Acme" <hello@acme.com>',
                  description:
                    "The sender people see. Empty: the username, when it's an email address.",
                }}
                value={draft.from}
                onChange={(from) => update({ from })}
              />
            </FieldGroup>
          </CardContent>

          <CardFooter className="flex-wrap gap-2">
            <SendTestButton body={body} disabled={pending !== null} />

            {settings.source === "admin" && (
              <Button
                type="button"
                variant="ghost"
                disabled={pending !== null}
                onClick={() => send("reset", api.emailSettings.reset)}
              >
                {pending === "reset" && <Spinner aria-hidden="true" />}
                Use installer settings
              </Button>
            )}

            <Button
              type="submit"
              className="ml-auto"
              disabled={pending !== null}
            >
              {pending === "save" && <Spinner aria-hidden="true" />}

              {pending === "save" ? "Checking the login…" : "Save"}
            </Button>
          </CardFooter>
        </Card>

        <FormError message={error} />
      </form>
    </div>
  )
}

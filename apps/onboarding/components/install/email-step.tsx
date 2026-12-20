import type { FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import { INBOX_FROM } from "@/config/email-modes"
import type { Smtp } from "@/lib/install-types"

import { EmailModeField } from "./email-mode-field"
import { StepActions } from "./step-actions"
import { TextField } from "./text-field"

export function EmailStep({
  value,
  onChange,
  onBack,
  onNext,
}: {
  value: Smtp
  onChange: (value: Smtp) => void
  onBack: () => void
  onNext: () => void
}) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onNext()
  }

  const set = (patch: Partial<Smtp>) => onChange({ ...value, ...patch })

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <EmailModeField
        value={value.mode}
        onValueChange={(mode) => set({ mode })}
      />

      {value.mode === "smtp" && (
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <TextField
              id="smtp-host"
              label="SMTP host"
              placeholder="smtp.resend.com"
              required
              value={value.host}
              onChange={(host) => set({ host })}
            />

            <TextField
              id="smtp-port"
              label="Port"
              inputMode="numeric"
              pattern="[0-9]+"
              required
              value={value.port}
              onChange={(port) => set({ port })}
            />
          </div>

          <TextField
            id="smtp-user"
            label="User"
            autoComplete="off"
            value={value.user}
            onChange={(user) => set({ user })}
          />

          <TextField
            id="smtp-pass"
            label="Password"
            type="password"
            autoComplete="new-password"
            value={value.pass}
            onChange={(pass) => set({ pass })}
          />

          <TextField
            id="smtp-from"
            label="From"
            description={
              'Optional, e.g. "Acme" <no-reply@acme.com>. Defaults to the user.'
            }
            value={value.from}
            onChange={(from) => set({ from })}
          />
        </FieldGroup>
      )}

      {value.mode === "mailpit" && (
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
            <TextField
              id="inbox-port"
              label="Inbox port"
              inputMode="numeric"
              pattern="[0-9]+"
              required
              value={value.inboxPort}
              onChange={(inboxPort) => set({ inboxPort })}
            />

            <TextField
              id="inbox-from"
              label="From"
              placeholder={INBOX_FROM}
              value={value.from}
              onChange={(from) => set({ from })}
            />
          </div>

          <p className="text-sm text-muted-foreground">
            {`Open http://localhost:${value.inboxPort || "…"} on the server to read the emails. It isn't reachable from outside: over SSH, forward the port first.`}
          </p>
        </FieldGroup>
      )}

      <StepActions onBack={onBack} />
    </form>
  )
}

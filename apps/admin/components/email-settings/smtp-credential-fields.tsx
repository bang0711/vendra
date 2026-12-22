import { CredentialField } from "@workspace/ui/components/credential-field"
import { FieldGroup } from "@workspace/ui/components/field"

import type { SmtpPreset } from "@/config/smtp-presets"
import type { SmtpDraft } from "@/lib/smtp-form"

import { SmtpHostChoice } from "./smtp-host-choice"

/** What the chosen provider needs from the owner; the preset fills in the rest. */
export function SmtpCredentialFields({
  preset,
  draft,
  onChange,
  keepPassword,
}: {
  preset: SmtpPreset
  draft: SmtpDraft
  onChange: (patch: Partial<SmtpDraft>) => void
  /** A password is stored for this provider: an empty field keeps it. */
  keepPassword: boolean
}) {
  const secret = preset.passField
  const custom = !preset.host && !preset.hosts && !preset.region

  return (
    <FieldGroup>
      {preset.hosts && (
        <SmtpHostChoice
          label={preset.hostsLabel ?? "Server"}
          hosts={preset.hosts}
          value={draft.choice}
          onValueChange={(choice) => onChange({ choice })}
        />
      )}

      {preset.region && (
        <CredentialField
          id="smtp-region"
          field={preset.region}
          value={draft.region}
          onChange={(region) => onChange({ region })}
          pattern={preset.region.pattern}
          required
        />
      )}

      {custom && (
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <CredentialField
            id="smtp-host"
            field={{ label: "Host", placeholder: "smtp.example.com" }}
            value={draft.host}
            onChange={(host) => onChange({ host })}
            required
          />

          <CredentialField
            id="smtp-port"
            field={{ label: "Port" }}
            value={draft.port}
            onChange={(port) => onChange({ port })}
            type="number"
            min={1}
            max={65535}
            required
          />
        </div>
      )}

      {preset.userField && (
        <CredentialField
          id="smtp-user"
          field={preset.userField}
          value={draft.user}
          onChange={(user) => onChange({ user })}
          required={!custom}
        />
      )}

      {secret && (
        <CredentialField
          id="smtp-pass"
          field={secret}
          value={draft.pass}
          onChange={(pass) => onChange({ pass })}
          link={preset.docs}
          type="password"
          autoComplete="new-password"
          placeholder={
            keepPassword
              ? "Leave empty to keep the saved one"
              : secret.placeholder
          }
          required={!keepPassword && !custom}
        />
      )}
    </FieldGroup>
  )
}

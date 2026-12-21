import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@workspace/ui/components/field"
import {
  RadioGroup,
  RadioGroupItem,
} from "@workspace/ui/components/radio-group"

import type { SmtpPreset, SmtpPresetId } from "@/config/smtp-presets"

import { ProviderLogo } from "./provider-logo"

/** The email provider, as selectable cards; Custom SMTP for any other server. */
export function SmtpPresetField({
  presets,
  value,
  onValueChange,
}: {
  presets: SmtpPreset[]
  value: SmtpPresetId
  onValueChange: (value: SmtpPresetId) => void
}) {
  return (
    <RadioGroup
      aria-label="Email provider"
      value={value}
      onValueChange={(v) => onValueChange(v as SmtpPresetId)}
      className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
    >
      {presets.map((preset) => (
        <FieldLabel key={preset.id} htmlFor={`smtp-${preset.id}`}>
          <Field orientation="horizontal">
            <ProviderLogo logo={preset.logo} />

            <FieldContent>
              <FieldTitle>{preset.name}</FieldTitle>

              <FieldDescription>{preset.description}</FieldDescription>
            </FieldContent>

            <RadioGroupItem id={`smtp-${preset.id}`} value={preset.id} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  )
}

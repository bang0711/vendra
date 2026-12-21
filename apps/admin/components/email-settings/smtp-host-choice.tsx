import { Field, FieldLabel, FieldTitle } from "@workspace/ui/components/field"
import {
  RadioGroup,
  RadioGroupItem,
} from "@workspace/ui/components/radio-group"

/** Which of a provider's hosts: a kind of account (Outlook) or data region (Mailgun). */
export function SmtpHostChoice({
  label,
  hosts,
  value,
  onValueChange,
}: {
  label: string
  hosts: { label: string; host: string }[]
  value: string
  onValueChange: (host: string) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <FieldTitle>{label}</FieldTitle>

      <RadioGroup
        aria-label={label}
        value={value}
        onValueChange={(v) => onValueChange(String(v))}
        className="flex flex-wrap gap-4"
      >
        {hosts.map(({ label: name, host }) => (
          <Field key={host} orientation="horizontal" className="w-auto">
            <RadioGroupItem id={`region-${host}`} value={host} />

            <FieldLabel htmlFor={`region-${host}`} className="font-normal">
              {name}
            </FieldLabel>
          </Field>
        ))}
      </RadioGroup>
    </div>
  )
}

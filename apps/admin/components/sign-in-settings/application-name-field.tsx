import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

export function ApplicationNameField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const empty = value.trim() === ""

  return (
    <Field data-invalid={empty ? true : undefined}>
      <FieldLabel htmlFor="app-name">Application name</FieldLabel>

      <Input
        id="app-name"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={60}
        aria-invalid={empty ? true : undefined}
      />

      {empty ? (
        <FieldError>Enter a name.</FieldError>
      ) : (
        <FieldDescription>
          Shown on the sign-in page and in sign-in emails.
        </FieldDescription>
      )}
    </Field>
  )
}

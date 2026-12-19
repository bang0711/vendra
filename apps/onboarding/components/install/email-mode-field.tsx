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

import { EMAIL_MODES } from "@/config/email-modes"
import type { EmailMode } from "@/lib/install-types"

/** Send email, test inbox or off, as selectable cards. */
export function EmailModeField({
  value,
  onValueChange,
}: {
  value: EmailMode
  onValueChange: (value: EmailMode) => void
}) {
  return (
    <RadioGroup
      aria-label="Email"
      value={value}
      onValueChange={(v) => onValueChange(v as EmailMode)}
    >
      {EMAIL_MODES.map((mode) => (
        <FieldLabel key={mode.value} htmlFor={`email-${mode.value}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{mode.title}</FieldTitle>

              <FieldDescription>{mode.description}</FieldDescription>
            </FieldContent>

            <RadioGroupItem id={`email-${mode.value}`} value={mode.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  )
}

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

import type { SignInSettings } from "@/lib/sign-in-settings"

type Mode = SignInSettings["signUpMode"]

const MODES: { value: Mode; title: string; description: string }[] = [
  {
    value: "PUBLIC",
    title: "Public",
    description: "Anyone who signs in gets an account.",
  },
  {
    value: "RESTRICTED",
    title: "Restricted",
    description: "Only emails and domains on the allowlist get an account.",
  },
]

/** Public or Restricted sign-ups, as two selectable cards. */
export function SignUpModeField({
  value,
  onValueChange,
}: {
  value: Mode
  onValueChange: (value: Mode) => void
}) {
  return (
    <RadioGroup
      aria-label="Sign-up mode"
      value={value}
      onValueChange={(v) => onValueChange(v as Mode)}
      className="sm:grid-cols-2"
    >
      {MODES.map((mode) => (
        <FieldLabel key={mode.value} htmlFor={`mode-${mode.value}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{mode.title}</FieldTitle>

              <FieldDescription>{mode.description}</FieldDescription>
            </FieldContent>

            <RadioGroupItem id={`mode-${mode.value}`} value={mode.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  )
}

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

import { DATA_MODES } from "@/config/data-modes"
import type { DataMode } from "@/lib/install-types"

/** Copy, start empty or keep what's there, as selectable cards. */
export function DataModeField({
  value,
  onValueChange,
}: {
  value: DataMode
  onValueChange: (value: DataMode) => void
}) {
  return (
    <RadioGroup
      aria-label="The shop's data"
      value={value}
      onValueChange={(v) => onValueChange(v as DataMode)}
    >
      {DATA_MODES.map((mode) => (
        <FieldLabel key={mode.value} htmlFor={`data-${mode.value}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{mode.title}</FieldTitle>

              <FieldDescription>{mode.description}</FieldDescription>
            </FieldContent>

            <RadioGroupItem id={`data-${mode.value}`} value={mode.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  )
}

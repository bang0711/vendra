import type { ComponentProps } from "react"

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

/** A labelled input with an optional hint below. */
export function TextField({
  id,
  label,
  description,
  value,
  onChange,
  ...props
}: Omit<ComponentProps<typeof Input>, "onChange" | "value"> & {
  id: string
  label: string
  description?: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>

      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={description ? `${id}-description` : undefined}
        {...props}
      />

      {description && (
        <FieldDescription id={`${id}-description`}>
          {description}
        </FieldDescription>
      )}
    </Field>
  )
}

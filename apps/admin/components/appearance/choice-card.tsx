import type { ReactNode } from "react"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@workspace/ui/components/field"
import { RadioGroupItem } from "@workspace/ui/components/radio-group"

/** One option of a RadioGroup, as a card: media, a title, an optional line, and the radio. */
export function ChoiceCard({
  id,
  value,
  title,
  description,
  media,
}: {
  id: string
  value: string
  title: string
  description?: string
  media: ReactNode
}) {
  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal">
        {media}

        <FieldContent>
          <FieldTitle>{title}</FieldTitle>

          {description && <FieldDescription>{description}</FieldDescription>}
        </FieldContent>

        <RadioGroupItem id={id} value={value} />
      </Field>
    </FieldLabel>
  )
}

import type { ReactNode } from "react"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@workspace/ui/components/field"
import { RadioGroupItem } from "@workspace/ui/components/radio-group"

/** One option of a RadioGroup, as a card: a small picture of it, then its radio and name. */
export function PreviewTile({
  id,
  value,
  title,
  description,
  preview,
}: {
  id: string
  value: string
  title: string
  description: string
  preview: ReactNode
}) {
  return (
    <FieldLabel htmlFor={id}>
      <Field>
        <div
          aria-hidden="true"
          className="aspect-video overflow-hidden rounded-md border"
        >
          {preview}
        </div>

        <div className="flex items-start gap-2">
          <RadioGroupItem id={id} value={value} className="mt-0.5" />

          <FieldContent>
            <FieldTitle>{title}</FieldTitle>

            <FieldDescription>{description}</FieldDescription>
          </FieldContent>
        </div>
      </Field>
    </FieldLabel>
  )
}

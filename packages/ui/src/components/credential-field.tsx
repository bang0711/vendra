import { ExternalLink } from "lucide-react"
import type { ComponentProps } from "react"

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

/** What a provider's form says about one of its settings. */
export type Credential = {
  label: string
  placeholder?: string
  description?: string
}

/** One labelled input of a provider's settings, with an optional hint and a "where to get it"
 * link. */
export function CredentialField({
  id,
  field,
  value,
  onChange,
  link,
  ...props
}: Omit<ComponentProps<typeof Input>, "id" | "value" | "onChange"> & {
  id: string
  field: Credential
  value: string
  onChange: (value: string) => void
  link?: { label: string; url: string }
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{field.label}</FieldLabel>

      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        autoComplete="off"
        spellCheck={false}
        {...props}
      />

      {(field.description || link) && (
        <FieldDescription>
          {field.description}

          {field.description && link && " "}

          {link && (
            <a href={link.url} target="_blank" rel="noreferrer">
              {link.label}

              <ExternalLink aria-hidden="true" className="ml-1 inline size-3" />
            </a>
          )}
        </FieldDescription>
      )}
    </Field>
  )
}

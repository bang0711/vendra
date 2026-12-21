import { Mail } from "lucide-react"

import { Field, FieldLabel } from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"

export function EmailField({ id = "email" }: { id?: string }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>Email</FieldLabel>

      <InputGroup>
        <InputGroupInput
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />

        <InputGroupAddon>
          <Mail aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}

import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

export function EmailField({ id = "email" }: { id?: string }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>Email</FieldLabel>

      <Input
        id={id}
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
      />
    </Field>
  )
}

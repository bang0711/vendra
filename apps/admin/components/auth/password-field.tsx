import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

/** `isNew`: choosing a password (sign-up), so the browser offers to generate and save one. */
export function PasswordField({ isNew = false }: { isNew?: boolean }) {
  return (
    <Field>
      <FieldLabel htmlFor="password">Password</FieldLabel>

      <Input
        id="password"
        name="password"
        type="password"
        autoComplete={isNew ? "new-password" : "current-password"}
        minLength={isNew ? 8 : undefined}
        required={isNew}
      />

      {isNew && <FieldDescription>At least 8 characters.</FieldDescription>}
    </Field>
  )
}

import { FieldGroup } from "@workspace/ui/components/field"

import type { Owner } from "@/lib/install-types"

import { TextField } from "./text-field"

/** Email and password of the account that owns the admin. */
export function OwnerFields({
  value,
  onChange,
}: {
  value: Owner
  onChange: (value: Owner) => void
}) {
  return (
    <FieldGroup>
      <TextField
        id="owner-email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={value.email}
        onChange={(email) => onChange({ ...value, email })}
      />

      <TextField
        id="owner-password"
        label="Password"
        description="At least 8 characters. This account owns the admin and decides who else gets in."
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
        value={value.password}
        onChange={(password) => onChange({ ...value, password })}
      />
    </FieldGroup>
  )
}

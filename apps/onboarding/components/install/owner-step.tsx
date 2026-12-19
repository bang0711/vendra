import type { FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import type { Owner } from "@/lib/install-types"

import { StepActions } from "./step-actions"
import { TextField } from "./text-field"

export function OwnerStep({
  value,
  onChange,
  onBack,
  onNext,
}: {
  value: Owner
  onChange: (value: Owner) => void
  onBack: () => void
  onNext: () => void
}) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onNext()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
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

      <StepActions onBack={onBack} />
    </form>
  )
}

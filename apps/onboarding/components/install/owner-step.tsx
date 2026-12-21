import type { FormEvent } from "react"

import type { Owner } from "@/lib/install-types"

import { OwnerFields } from "./owner-fields"
import { StepActions } from "./step-actions"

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
      <OwnerFields value={value} onChange={onChange} />

      <StepActions onBack={onBack} />
    </form>
  )
}

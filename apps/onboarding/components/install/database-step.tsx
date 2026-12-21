import type { FormEvent } from "react"

import type { Database } from "@/lib/install-types"

import { DatabaseFields } from "./database-fields"
import { StepActions } from "./step-actions"

export function DatabaseStep({
  value,
  onChange,
  onBack,
  onNext,
}: {
  value: Database
  onChange: (value: Database) => void
  onBack: () => void
  onNext: () => void
}) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onNext()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <DatabaseFields value={value} onChange={onChange} />

      <StepActions onBack={onBack} />
    </form>
  )
}

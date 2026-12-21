import type { FormEvent } from "react"

import type { Addresses } from "@/lib/install-types"

import { AddressesFields } from "./addresses-fields"
import { StepActions } from "./step-actions"

export function AddressesStep({
  value,
  onChange,
  onNext,
}: {
  value: Addresses
  onChange: (value: Addresses) => void
  onNext: () => void
}) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onNext()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <AddressesFields value={value} onChange={onChange} />

      <StepActions />
    </form>
  )
}

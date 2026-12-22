import type { FormEvent } from "react"

import { FieldDescription } from "@workspace/ui/components/field"
import type { StorageDraft } from "@workspace/ui/lib/storage-providers"

import { StepActions } from "./step-actions"
import { StorageFields } from "./storage-fields"

/** Where product images and other uploads go. */
export function StorageStep({
  value,
  onChange,
  onBack,
  onNext,
}: {
  value: StorageDraft
  onChange: (value: StorageDraft) => void
  onBack: () => void
  onNext: () => void
}) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onNext()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <StorageFields value={value} onChange={onChange} />

      <FieldDescription>
        Product images and other uploads go here. You can change it later in
        Admin &gt; Storage.
      </FieldDescription>

      <StepActions onBack={onBack} />
    </form>
  )
}

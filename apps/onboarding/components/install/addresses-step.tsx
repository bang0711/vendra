import { Store } from "lucide-react"
import type { FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import type { Addresses } from "@/lib/install-types"

import { StepActions } from "./step-actions"
import { TextField } from "./text-field"
import { ToggleItem } from "./toggle-item"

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
      <FieldGroup>
        <TextField
          id="admin-url"
          label="Admin address"
          description="Where you'll manage the shop, e.g. https://admin.example.com. Point its DNS at this server."
          type="url"
          required
          value={value.adminUrl}
          onChange={(adminUrl) => onChange({ ...value, adminUrl })}
        />

        <ToggleItem
          id="storefront"
          icon={<Store />}
          title="Storefront"
          description="The shop your customers visit. Off: only the admin runs; you can turn it on later in .env."
          checked={value.storefront}
          onCheckedChange={(storefront) => onChange({ ...value, storefront })}
        />

        {value.storefront && (
          <TextField
            id="storefront-url"
            label="Storefront address"
            description="Where customers shop, e.g. https://example.com. https:// addresses get a certificate automatically."
            type="url"
            required
            value={value.storefrontUrl}
            onChange={(storefrontUrl) => onChange({ ...value, storefrontUrl })}
          />
        )}
      </FieldGroup>

      <StepActions />
    </form>
  )
}

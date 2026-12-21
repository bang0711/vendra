import { Store } from "lucide-react"

import { FieldGroup } from "@workspace/ui/components/field"

import type { Addresses } from "@/lib/install-types"

import { TextField } from "./text-field"
import { ToggleItem } from "./toggle-item"

/** Admin address, and the storefront's when it's on. */
export function AddressesFields({
  value,
  onChange,
}: {
  value: Addresses
  onChange: (value: Addresses) => void
}) {
  return (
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
        description="The shop your customers visit. Off: only the admin runs; you can turn it on later."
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
  )
}

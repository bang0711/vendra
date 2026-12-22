import { FieldGroup } from "@workspace/ui/components/field"
import { StorageCredentialFields } from "@workspace/ui/components/storage/storage-credential-fields"
import { StorageProviderField } from "@workspace/ui/components/storage/storage-provider-field"
import {
  freshDraft,
  providerById,
  type StorageDraft,
} from "@workspace/ui/lib/storage-providers"

import { testStorage } from "@/app/actions"

import { ConnectionTest } from "./connection-test"

/**
 * Where uploaded files go: a provider on this server or in the cloud, its settings, and a test.
 * `saved` is the provider already in .env with a secret; an empty secret keeps that one.
 */
export function StorageFields({
  value,
  onChange,
  saved,
}: {
  value: StorageDraft
  onChange: (value: StorageDraft) => void
  saved?: StorageDraft
}) {
  const provider = providerById(value.preset)
  const keepSecret = saved?.preset === value.preset
  // Nothing to reach before the install for RustFS (it starts with Vendra) or a folder.
  const testable = provider.kind !== "rustfs" && provider.kind !== "disk"

  function choose(preset: string) {
    // Back to the saved provider: its values again. Another one: an empty form.
    onChange(saved?.preset === preset ? saved : freshDraft(preset))
  }

  return (
    <div className="flex flex-col gap-6">
      <StorageProviderField value={value.preset} onValueChange={choose} />

      {Object.keys(provider.fields).length > 0 && (
        <FieldGroup>
          <StorageCredentialFields
            provider={provider}
            draft={value}
            onChange={(patch) => onChange({ ...value, ...patch })}
            keepSecret={keepSecret}
          />
        </FieldGroup>
      )}

      {testable && (
        <ConnectionTest
          key={JSON.stringify(value)}
          test={() => testStorage(value)}
        />
      )}
    </div>
  )
}

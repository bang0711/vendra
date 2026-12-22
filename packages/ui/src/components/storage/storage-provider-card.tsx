import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@workspace/ui/components/field"
import { ProviderLogo } from "@workspace/ui/components/provider-logo"
import { RadioGroupItem } from "@workspace/ui/components/radio-group"
import type { StorageProvider } from "@workspace/ui/lib/storage-providers"

/** One provider of the storage RadioGroup, as a card with its logo. */
export function StorageProviderCard({
  provider,
  disabled,
}: {
  provider: StorageProvider
  disabled: boolean
}) {
  const id = `storage-${provider.id}`
  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal" data-disabled={disabled || undefined}>
        <ProviderLogo logo={provider.logo} />

        <FieldContent>
          <FieldTitle>{provider.name}</FieldTitle>

          <FieldDescription>
            {disabled
              ? "Off: turn it on in the installer's Change settings."
              : provider.description}
          </FieldDescription>
        </FieldContent>

        <RadioGroupItem id={id} value={provider.id} disabled={disabled} />
      </Field>
    </FieldLabel>
  )
}

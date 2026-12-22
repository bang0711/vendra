import type { ComponentProps } from "react"

import { CredentialField } from "@workspace/ui/components/credential-field"
import type {
  StorageDraft,
  StorageProvider,
} from "@workspace/ui/lib/storage-providers"

type Name = keyof StorageProvider["fields"]

/**
 * The fields `provider` asks for, in its own order; an empty secret keeps the saved one when
 * `keepSecret`.
 */
export function StorageCredentialFields({
  provider,
  draft,
  onChange,
  keepSecret,
}: {
  provider: StorageProvider
  draft: StorageDraft
  onChange: (patch: Partial<StorageDraft>) => void
  keepSecret: boolean
}) {
  // What each kind of field needs beyond its label.
  const inputs: Record<
    Name,
    Partial<ComponentProps<typeof CredentialField>>
  > = {
    endpoint: { type: "url", required: provider.kind !== "uploadcare" },
    region: {
      required: provider.fields.region?.required,
      pattern: "[a-z0-9-]+",
    },
    bucket: { required: true },
    accessKey: { required: true },
    secret: {
      type: "password",
      autoComplete: "new-password",
      required: !keepSecret,
      link: provider.help,
    },
  }

  return (
    <>
      {(Object.keys(provider.fields) as Name[]).map((name) => {
        const field = provider.fields[name]!
        return (
          <CredentialField
            key={name}
            id={`storage-${name}`}
            {...inputs[name]}
            field={
              name === "secret" && keepSecret
                ? { ...field, placeholder: "Saved; leave empty to keep it" }
                : field
            }
            value={draft[name]}
            onChange={(value) => onChange({ [name]: value })}
          />
        )
      })}
    </>
  )
}

"use client"

import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  FieldDescription,
  FieldGroup,
  FieldSeparator,
} from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import { StorageCredentialFields } from "@workspace/ui/components/storage/storage-credential-fields"
import { StorageProviderField } from "@workspace/ui/components/storage/storage-provider-field"
import {
  freshDraft,
  providerById,
  providerOf,
  type StorageDraft,
} from "@workspace/ui/lib/storage-providers"

import { FormError } from "@/components/auth/form-error"
import { api } from "@/lib/api"
import {
  draftOf,
  keepsSecret,
  storageBody,
  type StorageSettings,
} from "@/lib/storage-settings"

import { StorageSourceBadge } from "./storage-source-badge"
import { TestStorageButton } from "./test-storage-button"

type Result = { data: StorageSettings | null; error: { value: unknown } | null }

/**
 * Admin > Storage: pick where uploaded files go, enter the provider's keys, try them with a test
 * file, then save. Saving runs the same test first.
 */
export function StorageSettingsForm({ initial }: { initial: StorageSettings }) {
  const [settings, setSettings] = useState(initial)
  const [draft, setDraft] = useState(() => draftOf(initial))
  const [pending, setPending] = useState<"save" | "reset" | null>(null)
  const [error, setError] = useState<string | null>(null)

  const provider = providerById(draft.preset)
  const savedId = providerOf(settings).id
  const body = storageBody(draft)

  const update = (patch: Partial<StorageDraft>) =>
    setDraft((d) => ({ ...d, ...patch }))

  function chooseProvider(id: string) {
    // Back to the saved provider: its values again. Another one: an empty form.
    setDraft(id === savedId ? draftOf(settings) : freshDraft(id))
    setError(null)
  }

  async function send(kind: "save" | "reset", call: () => Promise<Result>) {
    setPending(kind)
    setError(null)
    try {
      const { data, error } = await call()
      if (!data) {
        const value = error?.value as { message?: string } | undefined
        setError(value?.message ?? "Couldn't save. Try again.")
        return
      }
      setSettings(data)
      setDraft(draftOf(data))
      toast.success(
        kind === "save"
          ? "Storage settings saved"
          : "Using the installer's storage"
      )
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(null)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send("save", () => api.storageSettings.update(body))
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          {/* The badge beside the title, not in CardAction, so a phone keeps the description's
              full width. */}
          <CardTitle className="flex flex-wrap items-center gap-2">
            Storage provider
            <StorageSourceBadge source={settings.source} />
          </CardTitle>

          <CardDescription>
            Product images and other uploads are kept here. Keep them on this
            server, or pick a cloud provider and enter its keys.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <StorageProviderField
              value={draft.preset}
              onValueChange={chooseProvider}
              rustfs={settings.rustfs}
            />

            {draft.preset !== savedId && (
              <FieldDescription>
                Files uploaded so far stay where they are now; new ones go to{" "}

                {provider.name}.
              </FieldDescription>
            )}

            {Object.keys(provider.fields).length > 0 && (
              <>
                <FieldSeparator />

                <StorageCredentialFields
                  provider={provider}
                  draft={draft}
                  onChange={update}
                  keepSecret={keepsSecret(draft, settings)}
                />
              </>
            )}
          </FieldGroup>
        </CardContent>

        <CardFooter className="flex-wrap gap-2">
          <TestStorageButton body={body} disabled={pending !== null} />

          {settings.source === "admin" && (
            <Button
              type="button"
              variant="ghost"
              disabled={pending !== null}
              onClick={() => send("reset", api.storageSettings.reset)}
            >
              {pending === "reset" && <Spinner aria-hidden="true" />}
              Use installer settings
            </Button>
          )}

          <Button type="submit" className="ml-auto" disabled={pending !== null}>
            {pending === "save" && <Spinner aria-hidden="true" />}

            {pending === "save" ? "Testing the storage…" : "Save"}
          </Button>
        </CardFooter>
      </Card>

      <FormError message={error} />
    </form>
  )
}

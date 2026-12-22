"use client"

import { FlaskConical } from "lucide-react"
import { useState, type MouseEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

import { api } from "@/lib/api"
import type { StorageBody } from "@/lib/storage-settings"

/**
 * Saves, reads back and deletes a test file with the settings in its form, saved or not, so they
 * can be tried before Save. The result shows as a toast.
 */
export function TestStorageButton({
  body,
  disabled,
}: {
  body: StorageBody
  disabled?: boolean
}) {
  const [pending, setPending] = useState(false)

  async function run(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form
    if (!form?.reportValidity()) return
    setPending(true)
    try {
      const { data, error } = await api.storageSettings.test(body)
      if (data)
        toast.success("It works: a test file was saved, read and deleted")
      else
        toast.error(
          (error?.value as { message?: string } | undefined)?.message ??
            "The test didn't work."
        )
    } catch {
      toast.error("Can't reach the server. Check your connection.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled || pending}
      onClick={run}
    >
      {pending ? (
        <Spinner aria-hidden="true" />
      ) : (
        <FlaskConical aria-hidden="true" />
      )}
      Test
    </Button>
  )
}

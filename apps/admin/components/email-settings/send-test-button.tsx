"use client"

import { Send } from "lucide-react"
import { useState, type MouseEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

import { api } from "@/lib/api"
import type { SmtpBody } from "@/lib/smtp-form"

/**
 * Emails the signed-in owner through the settings in its form, saved or not, so they can be
 * tried before Save. The result shows as a toast.
 */
export function SendTestButton({
  body,
  disabled,
}: {
  body: SmtpBody
  disabled?: boolean
}) {
  const [pending, setPending] = useState(false)

  async function send(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form
    if (!form?.reportValidity()) return
    setPending(true)
    try {
      const { data, error } = await api.emailSettings.test(body)
      if (data) toast.success(`Test email sent to ${data.sentTo}`)
      else
        toast.error(
          (error?.value as { message?: string } | undefined)?.message ??
            "Couldn't send the test email."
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
      onClick={send}
    >
      {pending ? <Spinner aria-hidden="true" /> : <Send aria-hidden="true" />}
      Send test email
    </Button>
  )
}

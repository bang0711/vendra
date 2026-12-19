"use client"

import { ArrowLeft, MailCheck } from "lucide-react"
import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { Alert, AlertDescription } from "@workspace/ui/components/reui/alert"
import { Spinner } from "@workspace/ui/components/spinner"

import { useAuthAction } from "@/hooks/use-auth-action"
import { sendSignInEmail, type SentEmail } from "@/lib/sign-in-email"

import { FormError } from "./form-error"

/** Under a sent link or code: go back to change the email, or send it again. */
export function SentActions({
  sent,
  onBack,
  onResent,
}: {
  sent: SentEmail
  onBack: () => void
  onResent: () => void
}) {
  const { pending, error, run } = useAuthAction()
  const [resent, setResent] = useState(false)
  const what = sent.method === "code" ? "code" : "link"

  async function resend() {
    setResent(false)
    const ok = await run(() => sendSignInEmail(sent))
    setResent(ok)
    if (ok) onResent()
  }

  return (
    <div className="flex flex-col gap-4">
      <FormError message={error} />

      {resent && (
        <Alert variant="success" role="status">
          <MailCheck aria-hidden="true" />

          <AlertDescription>We sent you a new {what}.</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          Use a different email
        </Button>

        <Button variant="ghost" size="sm" onClick={resend} disabled={pending}>
          {pending && <Spinner aria-hidden="true" />}

          {`Resend ${what}`}
        </Button>
      </div>
    </div>
  )
}

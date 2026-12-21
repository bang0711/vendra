"use client"

import { ArrowLeft, MailCheck } from "lucide-react"
import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { Alert, AlertDescription } from "@workspace/ui/components/reui/alert"
import { Spinner } from "@workspace/ui/components/spinner"

import { useAuthAction } from "@/hooks/use-auth-action"
import { useCooldown } from "@/hooks/use-cooldown"
import { sendSignInEmail, type SentEmail } from "@/lib/sign-in-email"

import { FormError } from "./form-error"

// The backend's EMAIL_COOLDOWN_SECONDS: one sign-in email per address per minute.
const COOLDOWN_SECONDS = 60

/**
 * Under a sent link or code: go back to change the email, or send it again once a minute has
 * passed since the last one (counted down on the button).
 */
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
  // The first email went out just before this mounted.
  const cooldown = useCooldown(COOLDOWN_SECONDS)
  const what = sent.method === "code" ? "code" : "link"

  async function resend() {
    setResent(false)
    const ok = await run(() => sendSignInEmail(sent))
    setResent(ok)
    if (ok) {
      cooldown.restart()
      onResent()
    }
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

        <Button
          variant="ghost"
          size="sm"
          onClick={resend}
          disabled={pending || cooldown.left > 0}
        >
          {pending && <Spinner aria-hidden="true" />}

          {cooldown.left > 0
            ? `Resend ${what} in ${cooldown.left}s`
            : `Resend ${what}`}
        </Button>
      </div>
    </div>
  )
}

import { ArrowLeft, Copy } from "lucide-react"
import type { FormEvent } from "react"

import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

import { FormError } from "@/components/auth/form-error"
import { PasswordField } from "@/components/auth/password-field"
import { MOVE_STEPS } from "@/config/database-move"
import { copyActive, type CopyJob } from "@/lib/database"

import { CopyProgress } from "./copy-progress"
import { CopyRoute } from "./copy-route"
import { StepFrame } from "./step-frame"

/** Step 2: what goes where and the owner's password; then the running copy's progress. */
export function CopyStep({
  from,
  to,
  job,
  starting,
  cancelling,
  error,
  onBack,
  onCopy,
  onCancel,
}: {
  from: string
  to: string
  /** The copy started from this page, or the one running. */
  job: CopyJob | null
  starting: boolean
  cancelling: boolean
  error: string | null
  onBack: () => void
  onCopy: (password: string) => void
  onCancel: () => void
}) {
  const running = copyActive(job)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onCopy(String(new FormData(event.currentTarget).get("password")))
  }

  const route = <CopyRoute from={from} to={to} />

  if (job && running)
    return (
      <StepFrame step={MOVE_STEPS[1]}>
        {route}

        <CopyProgress job={job} cancelling={cancelling} onCancel={onCancel} />
      </StepFrame>
    )

  return (
    <form onSubmit={submit}>
      <StepFrame
        step={MOVE_STEPS[1]}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={starting}
              onClick={onBack}
            >
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>

            <Button type="submit" disabled={starting}>
              {starting ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Copy aria-hidden="true" />
              )}

              {job ? "Try again" : "Copy the shop"}
            </Button>
          </>
        }
      >
        {route}

        {/* A password is short: a full-width field reads as a URL or a note. */}
        <div className="flex max-w-sm flex-col gap-2">
          <PasswordField id="confirm-password" label="Your password" required />

          <p className="text-xs text-muted-foreground">
            The copy holds every account, so it needs your password, not just
            your session.
          </p>
        </div>

        {job?.state === "cancelled" && (
          <p className="text-sm text-muted-foreground" role="status">
            The copy was cancelled; nothing was kept in the new database.
          </p>
        )}

        <FormError message={error ?? job?.error} />
      </StepFrame>
    </form>
  )
}

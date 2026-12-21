import { ArrowRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import { FormError } from "@/components/auth/form-error"
import { MOVE_STEPS } from "@/config/database-move"
import type { CheckedDatabase } from "@/lib/database"

import { DatabaseCheckResult } from "./database-check-result"
import { DatabaseUrlField } from "./database-url-field"
import { StepFrame } from "./step-frame"

/** Step 1: enter the new database and check it can take a copy. */
export function ConnectStep({
  url,
  onUrlChange,
  checked,
  checking,
  error,
  onCheck,
  onNext,
}: {
  url: string
  onUrlChange: (url: string) => void
  checked: CheckedDatabase | null
  checking: boolean
  error: string | null
  onCheck: () => void
  onNext: () => void
}) {
  return (
    <StepFrame
      step={MOVE_STEPS[0]}
      footer={
        <>
          <span />

          <Button disabled={checked?.state !== "empty"} onClick={onNext}>
            Continue
            <ArrowRight aria-hidden="true" />
          </Button>
        </>
      }
    >
      <DatabaseUrlField
        value={url}
        onChange={onUrlChange}
        onCheck={onCheck}
        checking={checking}
      />

      {checked && <DatabaseCheckResult result={checked} />}

      <FormError message={error} />
    </StepFrame>
  )
}

"use client"

import { CircleCheck, RotateCcw } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

import { INSTALL_COMMAND, MOVE_STEPS } from "@/config/database-move"
import { useSwitchDatabase } from "@/hooks/use-switch-database"
import type { CopyJob } from "@/lib/database"

import { CommandBlock } from "./command-block"
import { RestartWait } from "./restart-wait"
import { StepFrame } from "./step-frame"
import { SwitchForm } from "./switch-form"

/**
 * Step 3: the copy is done and checked. Switch Vendra over from here, which restarts the
 * backend; or, outside a Docker install, on the server with the installer.
 */
export function SwitchStep({
  job,
  url,
  canSwitch,
  onStartOver,
}: {
  job: CopyJob
  /** The URL copied to, while this page still has it: only needed when the copy didn't keep it. */
  url: string
  canSwitch: boolean
  onStartOver: () => void
}) {
  // Back on the new database, this copy belongs to the old one's history: start over.
  const { pending, restarting, error, run } = useSwitchDatabase(
    job.target,
    onStartOver
  )

  return (
    <StepFrame
      step={MOVE_STEPS[2]}
      footer={
        <>
          <span />

          <Button
            variant="outline"
            disabled={pending || restarting}
            onClick={onStartOver}
          >
            <RotateCcw aria-hidden="true" />
            Copy to another database
          </Button>
        </>
      }
    >
      <Alert variant="success" role="status">
        <CircleCheck aria-hidden="true" />

        <AlertTitle>
          {`Copied ${job.rowsDone.toLocaleString()} records in ${job.tablesTotal} tables to ${job.target}`}
        </AlertTitle>

        <AlertDescription>
          Every table matched the original. What changes until you switch is
          brought over when you do.
        </AlertDescription>
      </Alert>

      {!canSwitch ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">
            {
              "This Vendra doesn't run in Docker, so it can't restart itself. Run this on the server, enter the new database, and choose \u201cUse the data already there\u201d:"
            }
          </p>

          <CommandBlock command={INSTALL_COMMAND} label="Install command" />
        </div>
      ) : restarting ? (
        <RestartWait target={job.target} />
      ) : (
        <SwitchForm
          target={job.target}
          askUrl={!job.addressSaved && !url.trim()}
          pending={pending}
          error={error}
          onSwitch={(password, entered) =>
            run(password, job.addressSaved ? undefined : entered || url.trim())
          }
        />
      )}
    </StepFrame>
  )
}

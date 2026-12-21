import { X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@workspace/ui/components/progress"
import { Spinner } from "@workspace/ui/components/spinner"

import type { CopyJob } from "@/lib/database"

/** How far a running copy got: rows streamed, the table it's on, then the check; and Cancel. */
export function CopyProgress({
  job,
  cancelling,
  onCancel,
}: {
  job: CopyJob
  cancelling: boolean
  onCancel: () => void
}) {
  const percent = job.rowsTotal
    ? Math.round((job.rowsDone / job.rowsTotal) * 100)
    : null
  const label =
    job.state === "queued"
      ? "Waiting for another job to finish…"
      : job.tablesTotal === 0
        ? "Preparing the new database…"
        : job.table
          ? `Copying ${job.table} (table ${job.tablesDone + 1} of ${job.tablesTotal})`
          : job.rowsDone === job.rowsTotal
            ? "Checking the copy against the original…"
            : "Copying…"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2" role="status" aria-live="polite">
        <Progress value={percent}>
          <ProgressLabel>{label}</ProgressLabel>

          <ProgressValue />
        </Progress>

        <p className="text-xs text-muted-foreground">
          {`${job.rowsDone.toLocaleString()} of ${job.rowsTotal.toLocaleString()} records. You can leave this page; the copy keeps going.`}
        </p>
      </div>

      <div className="flex justify-end border-t pt-4">
        <Button variant="outline" disabled={cancelling} onClick={onCancel}>
          {cancelling ? (
            <Spinner aria-hidden="true" />
          ) : (
            <X aria-hidden="true" />
          )}
          Cancel copy
        </Button>
      </div>
    </div>
  )
}

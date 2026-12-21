"use client"

import { RotateCcw } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

import { useJobAction } from "@/hooks/use-job-action"
import { api } from "@/lib/api"

/** Runs a failed or cancelled job again, from the input it was started with. */
export function RetryJobButton({ id }: { id: string }) {
  const { pending, run } = useJobAction()

  return (
    <Button
      disabled={pending}
      onClick={() =>
        run(
          () => api.job.retry(id),
          () => "Job queued again"
        )
      }
    >
      {pending ? (
        <Spinner aria-hidden="true" />
      ) : (
        <RotateCcw aria-hidden="true" />
      )}
      Rerun job
    </Button>
  )
}

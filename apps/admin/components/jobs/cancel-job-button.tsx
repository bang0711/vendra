"use client"

import { X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

import { useJobAction } from "@/hooks/use-job-action"
import { api } from "@/lib/api"

/** Cancels a queued or running job. */
export function CancelJobButton({ id }: { id: string }) {
  const { pending, run } = useJobAction()

  return (
    <Button
      variant="destructive"
      disabled={pending}
      onClick={() =>
        run(
          () => api.job.cancel(id),
          () => "Job cancelled"
        )
      }
    >
      {pending ? <Spinner aria-hidden="true" /> : <X aria-hidden="true" />}
      Cancel job
    </Button>
  )
}

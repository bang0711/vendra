"use client"

import { RotateCcw } from "lucide-react"
import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

import { useJobAction } from "@/hooks/use-job-action"
import { api } from "@/lib/api"

const jobs = (n: number) => `${n} failed job${n === 1 ? "" : "s"}`

/** Runs every failed job again, after a confirmation: each may do heavy work, e.g. a copy. */
export function RetryFailedButton({ count }: { count: number }) {
  const [open, setOpen] = useState(false)
  const { pending, run } = useJobAction()

  async function retry() {
    const done = await run(
      () => api.job.retryFailed(),
      ({ retried, skipped }) =>
        skipped
          ? `${retried} queued again; ${skipped} couldn't run again`
          : `${retried} queued again`
    )
    if (done) setOpen(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <RotateCcw aria-hidden="true" />
        Rerun failed
      </Button>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{`Run ${jobs(count)} again?`}</AlertDialogTitle>

          <AlertDialogDescription>
            Each goes back in the queue with the input it was started with. Jobs
            of one kind run one at a time.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep them</AlertDialogCancel>

          <AlertDialogAction disabled={pending} onClick={retry}>
            {pending ? (
              <Spinner aria-hidden="true" />
            ) : (
              <RotateCcw aria-hidden="true" />
            )}
            Rerun all
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

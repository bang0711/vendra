"use client"

import { Check } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Stepper,
  StepperContent,
  StepperPanel,
} from "@workspace/ui/components/reui/stepper"

import { api } from "@/lib/api"
import { copyActive, type CheckedDatabase, type CopyJob } from "@/lib/database"
import { databaseAddress } from "@/lib/database-address"

import { ConnectStep } from "./connect-step"
import { CopyStep } from "./copy-step"
import { MoveStepsNav } from "./move-steps-nav"
import { SwitchStep } from "./switch-step"

const message = (error: { value: unknown } | null, fallback: string) =>
  (error?.value as { message?: string } | undefined)?.message ?? fallback

const OFFLINE = "Can't reach the server. Check your connection and try again."

// How often a running copy's progress is fetched.
const POLL_MS = 1000

const stepOf = (job: CopyJob | null) =>
  copyActive(job) ? 2 : job?.state === "done" ? 3 : 1

/**
 * Connect to another database, copy the shop into it as a background job, then switch over on
 * the server. Picks up a copy that is still running, or the last one that finished.
 */
export function MoveDatabaseCard({
  from,
  initialJob,
  canSwitch,
}: {
  from: string
  initialJob: CopyJob | null
  /** Vendra can restart itself on the copy (a Docker install). */
  canSwitch: boolean
}) {
  // A failed or cancelled copy from an earlier visit doesn't hold this page back.
  const [job, setJob] = useState(() =>
    copyActive(initialJob) || initialJob?.state === "done" ? initialJob : null
  )
  const [step, setStep] = useState(() => stepOf(job))
  const [url, setUrl] = useState("")
  const [checked, setChecked] = useState<CheckedDatabase | null>(null)
  const [pending, setPending] = useState<"check" | "copy" | "cancel" | null>(
    null
  )
  const [error, setError] = useState<string | null>(null)

  const running = copyActive(job)

  useEffect(() => {
    if (!running) return
    const timer = setInterval(async () => {
      const { data } = await api.database
        .copyJob()
        .catch(() => ({ data: null }))
      if (!data?.job) return
      setJob(data.job)
      if (data.job.state === "done") {
        setStep(3)
        toast.success("Shop data copied and checked")
      }
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [running])

  async function call<T>(
    kind: "check" | "copy" | "cancel",
    request: () => Promise<{
      data: T | null
      error: { value: unknown } | null
    }>,
    fallback: string
  ) {
    setPending(kind)
    setError(null)
    try {
      const { data, error } = await request()
      if (!data) setError(message(error, fallback))
      return data
    } catch {
      setError(OFFLINE)
      return null
    } finally {
      setPending(null)
    }
  }

  async function check() {
    setChecked(null)
    const data = await call(
      "check",
      () => api.database.check({ url: url.trim() }),
      "Couldn't check that database."
    )
    if (data) setChecked(data)
  }

  async function copy(password: string) {
    const data = await call(
      "copy",
      () => api.database.copy({ url: url.trim(), password }),
      "Couldn't start the copy."
    )
    if (data) setJob(data.job)
  }

  async function cancel() {
    const data = await call(
      "cancel",
      () => api.database.cancelCopy(),
      "Couldn't cancel the copy."
    )
    if (data) toast.info("Cancelling the copy…")
  }

  function startOver() {
    setJob(null)
    setUrl("")
    setChecked(null)
    setError(null)
    setStep(1)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Move to another database</CardTitle>

        <CardDescription>
          Copy the shop into a new PostgreSQL, then switch Vendra over to it.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Stepper
          value={step}
          onValueChange={setStep}
          orientation="vertical"
          indicators={{
            completed: <Check aria-hidden="true" className="size-3.5" />,
          }}
          className="grid items-start gap-6 md:grid-cols-[15rem_minmax(0,1fr)]"
        >
          <MoveStepsNav step={step} locked={running || job?.state === "done"} />

          <StepperPanel>
            <StepperContent value={1}>
              <ConnectStep
                url={url}
                onUrlChange={(next) => {
                  setUrl(next)
                  setChecked(null)
                }}
                checked={checked}
                checking={pending === "check"}
                error={error}
                onCheck={check}
                onNext={() => {
                  setError(null)
                  setStep(2)
                }}
              />
            </StepperContent>

            <StepperContent value={2}>
              <CopyStep
                from={from}
                to={job?.target ?? databaseAddress(url)}
                job={job}
                starting={pending === "copy"}
                cancelling={pending === "cancel"}
                error={error}
                onBack={() => {
                  setError(null)
                  setStep(1)
                }}
                onCopy={copy}
                onCancel={cancel}
              />
            </StepperContent>

            <StepperContent value={3}>
              {job?.state === "done" && (
                <SwitchStep
                  job={job}
                  url={url}
                  canSwitch={canSwitch}
                  onStartOver={startOver}
                />
              )}
            </StepperContent>
          </StepperPanel>
        </Stepper>
      </CardContent>
    </Card>
  )
}

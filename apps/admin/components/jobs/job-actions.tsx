import { jobActive, type JobRow } from "@/lib/jobs"

import { CancelJobButton } from "./cancel-job-button"
import { RetryJobButton } from "./retry-job-button"

/** Cancel while a job waits or runs, or Rerun once it failed or was cancelled. */
export function JobActions({ job }: { job: JobRow }) {
  return jobActive(job) ? (
    <CancelJobButton id={job.id} />
  ) : (
    job.state !== "done" && <RetryJobButton id={job.id} />
  )
}

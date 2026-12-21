import type { Api } from "@workspace/api"

type Data<T extends (...args: never[]) => Promise<{ data: unknown }>> =
  NonNullable<Awaited<ReturnType<T>>["data"]>

/** One page of Admin > Jobs, with the count per state. */
export type JobList = Data<Api["job"]["list"]>

/** A background job as Admin > Jobs lists it. */
export type JobRow = JobList["jobs"][number]

export type JobState = JobRow["state"]

/** One job's page: the job and the last lines of its log. */
export type JobDetail = Data<Api["job"]["get"]>

export type JobLogLine = JobDetail["logs"][number]

/** A database copy's progress, as the backend reports it (lib/copy-database.ts). */
export type CopyJobProgress = {
  phase?: "preparing" | "copying" | "checking"
  table?: string | null
  tablesDone?: number
  rowsDone?: number
  rowsTotal?: number
  tables?: { name: string; rows: number; copied: number }[]
}

/** Waiting for its turn, or running: it can still be cancelled. */
export const jobActive = (job: JobRow) =>
  job.state === "queued" || job.state === "running"

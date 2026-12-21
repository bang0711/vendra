import type { Job, JobState } from "../../../generated/prisma/client"
import { cancelJob, retryFailed, retryJob } from "../../../lib/jobs"
import { prisma } from "../../../lib/prisma"

const view = (job: Job) => ({
  id: job.id,
  kind: job.kind,
  state: job.state,
  target: job.target,
  progress: job.progress as Record<string, unknown>,
  error: job.error,
  attempts: job.attempts,
  createdAt: job.createdAt.toISOString(),
  startedAt: job.startedAt?.toISOString() ?? null,
  heartbeatAt: job.heartbeatAt.toISOString(),
  finishedAt: job.finishedAt?.toISOString() ?? null,
})

// Log lines a job's page shows: the last ones, which tell where it is or how it ended.
const LOG_LINES = 500

export const JobService = {
  /** One job and the last lines of its log, oldest first. Null when there's no such job. */
  async get(id: string) {
    const [job, logs, logsTotal] = await prisma.$transaction([
      prisma.job.findUnique({ where: { id } }),
      prisma.jobLog.findMany({
        where: { jobId: id },
        orderBy: { id: "desc" },
        take: LOG_LINES,
      }),
      prisma.jobLog.count({ where: { jobId: id } }),
    ])
    if (!job) return null
    return {
      job: view(job),
      logs: logs.reverse().map((line) => ({
        id: line.id,
        attempt: line.attempt,
        at: line.at.toISOString(),
        level: line.level as "info" | "warn" | "error",
        message: line.message,
      })),
      logsTotal,
    }
  },

  /** Runs a failed or cancelled job again. Null when there's no such job. */
  async retry(id: string) {
    const retried = await retryJob(id)
    return (
      retried &&
      (retried.ok ? { ok: true as const, job: view(retried.job) } : retried)
    )
  },

  retryFailed,

  /** One page of jobs in `state` (all when left out), newest first, and the count per state. */
  async list({
    state,
    page = 1,
    size = 20,
  }: {
    state?: JobState
    page?: number
    size?: number
  }) {
    const where = state ? { state } : {}
    const [groups, total, jobs] = await prisma.$transaction([
      prisma.job.groupBy({
        by: ["state"],
        _count: { _all: true },
        orderBy: { state: "asc" },
      }),
      prisma.job.count({ where }),
      prisma.job.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * size,
        take: size,
      }),
    ])
    const counts = { queued: 0, running: 0, done: 0, failed: 0, cancelled: 0 }
    for (const group of groups)
      counts[group.state] = (group._count as { _all: number })._all
    return { counts, total, page, pageSize: size, jobs: jobs.map(view) }
  },

  /**
   * Cancels a queued or running job. Null when there's no such job; an error when it finished
   * or runs in another backend process.
   */
  async cancel(
    id: string
  ): Promise<
    | { ok: true; job: ReturnType<typeof view> }
    | { ok: false; error: string }
    | null
  > {
    const job = await prisma.job.findUnique({ where: { id } })
    if (!job) return null
    if (job.state !== "queued" && job.state !== "running")
      return { ok: false, error: "This job has finished." }
    if (!(await cancelJob(id)))
      return {
        ok: false,
        error: "This job runs in another backend process; cancel it there.",
      }
    const after = await prisma.job.findUnique({ where: { id } })
    return { ok: true, job: view(after ?? job) }
  },
}

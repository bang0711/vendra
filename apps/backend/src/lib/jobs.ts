import { randomUUID } from "node:crypto"

import { Prisma, type Job } from "../generated/prisma/client"
import { prisma } from "./prisma"
import { open, seal } from "./secret-box"

/** This backend process, so the monitor can tell its own jobs from those of one that died. */
const RUNNER = randomUUID()

// Progress is written at most this often.
const PROGRESS_MS = 1000
// A running job's heartbeat, written whether or not it reports progress.
const HEARTBEAT_MS = 5000
// The monitor's rounds; each also beats for this process's queued jobs.
const MONITOR_MS = 30_000
// A job of another process that has been quiet this long died with it (e.g. a restart).
const ORPHANED_MS = 60_000
// A job of this process that has reported and logged nothing this long is stuck: stopped, and
// failed. Its heartbeat can't tell: that beats on a timer.
const STALLED_MS = 10 * 60_000

/** Jobs of this process, queued or running, by id: aborting one stops it. `activeAt` is when a
 * running one last reported or logged; null while it waits. */
const live = new Map<
  string,
  { controller: AbortController; activeAt: number | null }
>()

/** Per kind, this process's queued jobs, oldest first. A kind runs 1 job at a time. */
const queues = new Map<string, { id: string; run: () => Promise<void> }[]>()

/** Kinds with a job running in this process. */
const busy = new Set<string>()

export class JobCancelled extends Error {
  constructor() {
    super("Cancelled.")
  }
}

const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

type Level = "info" | "warn" | "error"

/** Adds a line to a job's log, for its current attempt. */
const writeLog = (
  jobId: string,
  attempt: number,
  message: string,
  level: Level = "info"
) =>
  prisma.jobLog
    .create({ data: { jobId, attempt, message, level } })
    .catch((error) => console.error(`[jobs] log ${jobId}:`, reason(error)))

const seconds = (ms: number) =>
  ms < 10_000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms / 1000)}s`

async function finish(
  id: string,
  state: "done" | "failed" | "cancelled",
  error: string | null = null,
  keepInput = false
) {
  // Only an unfinished job finishes: the monitor may have failed it already.
  const { count } = await prisma.job.updateMany({
    where: { id, state: { in: ["queued", "running"] } },
    // A finished job keeps its input only to run again: a succeeded one has no use for it,
    // unless its kind needs it next (`keepInput`).
    data: {
      state,
      error,
      finishedAt: new Date(),
      ...(state === "done" && !keepInput && { input: null }),
    },
  })
  if (!count) return
  const job = await prisma.job.findUnique({ where: { id } })
  if (!job) return
  const took = job.startedAt
    ? ` after ${seconds(job.finishedAt!.getTime() - job.startedAt.getTime())}`
    : ""
  await (state === "done"
    ? writeLog(id, job.attempts, `Succeeded${took}.`)
    : state === "cancelled"
      ? writeLog(id, job.attempts, `Cancelled${took}.`, "warn")
      : writeLog(id, job.attempts, `Failed${took}: ${error}`, "error"))
}

/** Starts the next queued job of `kind`, unless one of that kind runs. */
function next(kind: string) {
  if (busy.has(kind)) return
  const job = queues.get(kind)?.shift()
  if (!job) return
  busy.add(kind)
  void job.run().finally(() => {
    busy.delete(kind)
    next(kind)
  })
}

/** What a running job is handed besides its input. */
export type JobContext<P> = {
  /** How far it got, in the kind's own shape; saved about once a second. */
  report: (progress: P) => void
  /** A line for its log in Admin > Jobs: each step, not each row. Never a secret. */
  log: (message: string, level?: Level) => void
  /** Aborts when the job is cancelled: stop then, by throwing JobCancelled. */
  signal: AbortSignal
}

/** What a job of some kind does with its input. */
type Work<I, P> = (input: I, job: JobContext<P>) => Promise<unknown>

/** The work of each kind of job, as defineJob registered it. */
const kinds = new Map<string, Work<never, object>>()
// Kinds whose input outlives success, for the step after (see defineJob's `keepInput`).
const keepsInput = new Set<string>()

/** Queues a saved job of this process; it runs when no other job of its kind runs here. */
function enqueue(job: Job, input: unknown) {
  const work = kinds.get(job.kind)!
  const controller = new AbortController()
  const entry: { controller: AbortController; activeAt: number | null } = {
    controller,
    activeAt: null,
  }
  live.set(job.id, entry)

  // One after another, so the log keeps the order the lines were written in.
  let logged: Promise<unknown> = Promise.resolve()
  const log = (message: string, level: Level = "info") => {
    entry.activeAt = Date.now()
    logged = logged.then(() => writeLog(job.id, job.attempts, message, level))
  }

  let latest: object | null = null
  let lastWrite = 0
  const write = () => {
    lastWrite = Date.now()
    return prisma.job
      .updateMany({
        where: { id: job.id, state: "running" },
        data: {
          progress: (latest ?? {}) as Prisma.InputJsonValue,
          heartbeatAt: new Date(),
        },
      })
      .catch(() => {}) // a missed heartbeat is caught up by the next one
  }
  const report = (progress: object) => {
    latest = progress
    entry.activeAt = Date.now()
    if (Date.now() - lastWrite >= PROGRESS_MS) void write()
  }

  const run = async () => {
    const now = new Date()
    const { count } = await prisma.job.updateMany({
      where: { id: job.id, state: "queued" },
      data: { state: "running", startedAt: now, heartbeatAt: now },
    })
    // Failed or cancelled while it waited.
    if (!count) return void live.delete(job.id)

    entry.activeAt = Date.now()
    log(`Started (attempt ${job.attempts}).`)
    const heartbeat = setInterval(() => void write(), HEARTBEAT_MS)
    await work(input as never, { report, log, signal: controller.signal })
      .then(
        async () => {
          // Before finishing: the write only lands on a running job.
          await write()
          await logged
          await finish(job.id, "done", null, keepsInput.has(job.kind))
        },
        async (error) => {
          await write()
          await logged
          await (controller.signal.aborted && error instanceof JobCancelled
            ? finish(job.id, "cancelled")
            : finish(job.id, "failed", reason(error)))
        }
      )
      .catch((error) => console.error(`[jobs] ${job.kind} ${job.id}:`, error))
      .finally(() => {
        clearInterval(heartbeat)
        live.delete(job.id)
      })
  }

  queues.set(job.kind, [...(queues.get(job.kind) ?? []), { id: job.id, run }])
  next(job.kind)
}

/**
 * Registers what a job of `kind` does, and returns the function that starts one: it saves the
 * job, queued, with its input sealed (so a failed one can run again), and returns at once.
 */
export function defineJob<I, P extends object>(
  kind: string,
  work: Work<I, P>,
  /** keepInput: a succeeded job keeps its input too, for the step after it (which clears it,
   * `clearJobInput`). */
  { keepInput = false }: { keepInput?: boolean } = {}
) {
  kinds.set(kind, work as Work<never, object>)
  if (keepInput) keepsInput.add(kind)
  return async (target: string, input: I): Promise<Job> => {
    const job = await prisma.job.create({
      data: {
        kind,
        target,
        runner: RUNNER,
        input: await seal(JSON.stringify(input)),
      },
    })
    await writeLog(job.id, job.attempts, "Queued.")
    enqueue(job, input)
    return job
  }
}

/**
 * Runs a failed or cancelled job again, from its saved input: back in the queue, as its next
 * attempt. Null when there's no such job; an error when it can't run again.
 */
export async function retryJob(
  id: string
): Promise<{ ok: true; job: Job } | { ok: false; error: string } | null> {
  const job = await prisma.job.findUnique({ where: { id } })
  if (!job) return null
  if (job.state !== "failed" && job.state !== "cancelled")
    return { ok: false, error: "Only a failed or cancelled job can run again." }
  if (!kinds.has(job.kind))
    return {
      ok: false,
      error: "This backend doesn't know how to run this kind of job.",
    }
  if (!job.input)
    return {
      ok: false,
      error:
        "This job is older than reruns, so its input wasn't kept. Start it again where you started it.",
    }

  let input: unknown
  try {
    input = JSON.parse(await open(job.input))
  } catch {
    return {
      ok: false,
      error:
        "This job's saved input can't be read: BETTER_AUTH_SECRET changed since it ran.",
    }
  }

  const now = new Date()
  const { count } = await prisma.job.updateMany({
    where: { id, state: job.state },
    data: {
      state: "queued",
      error: null,
      progress: {},
      runner: RUNNER,
      createdAt: now,
      startedAt: null,
      heartbeatAt: now,
      finishedAt: null,
      attempts: { increment: 1 },
    },
  })
  if (!count)
    return {
      ok: false,
      error: "This job changed meanwhile. Reload, then try again.",
    }
  const queued = await prisma.job.findUniqueOrThrow({ where: { id } })
  await writeLog(
    id,
    queued.attempts,
    `Queued again (attempt ${queued.attempts}).`
  )
  enqueue(queued, input)
  return { ok: true, job: queued }
}

/** Runs every failed job again, oldest first; says how many went back in the queue. */
export async function retryFailed() {
  const failed = await prisma.job.findMany({
    where: { state: "failed" },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  })
  let retried = 0
  for (const { id } of failed) if ((await retryJob(id))?.ok) retried++
  return { retried, skipped: failed.length - retried }
}

/** The newest job of `kind`, whatever its state; null before any. */
export const latestJob = (kind: string) =>
  prisma.job.findFirst({ where: { kind }, orderBy: { createdAt: "desc" } })

/**
 * Cancels a job of this process: a queued one leaves the queue, a running one is asked to stop.
 * False when it isn't queued or running here.
 */
export async function cancelJob(id: string) {
  for (const queue of queues.values()) {
    const at = queue.findIndex((job) => job.id === id)
    if (at === -1) continue
    queue.splice(at, 1)
    live.delete(id)
    await finish(id, "cancelled")
    return true
  }
  const running = live.get(id)
  running?.controller.abort()
  return Boolean(running)
}

/** One round of the monitor: fails jobs that died with their process or got stuck. */
export async function checkJobs(now = Date.now()) {
  // Queued jobs report nothing themselves: beat for them, so other processes see them alive.
  const waiting = [...queues.values()].flat().map((job) => job.id)
  if (waiting.length)
    await prisma.job.updateMany({
      where: { id: { in: waiting }, state: "queued" },
      data: { heartbeatAt: new Date(now) },
    })

  const quiet = await prisma.job.findMany({
    where: {
      state: { in: ["queued", "running"] },
      heartbeatAt: { lt: new Date(now - ORPHANED_MS) },
    },
  })
  for (const job of quiet) {
    const mine = live.get(job.id)
    if (!mine && job.runner !== RUNNER) {
      await finish(
        job.id,
        "failed",
        job.state === "queued"
          ? "The backend restarted before this ran."
          : "The backend restarted while this ran."
      )
    } else if (!mine) {
      await finish(job.id, "failed", "This job stopped.")
    }
  }

  // This process's running jobs beat on a timer, so they're never quiet: watch what they do.
  for (const [id, { controller, activeAt }] of live)
    if (activeAt !== null && now - activeAt > STALLED_MS) {
      controller.abort()
      await finish(
        id,
        "failed",
        "It did nothing for 10 minutes, so it was stopped."
      )
    }
}

/** Runs the monitor now and every 30 seconds, for as long as the backend runs. */
export function startJobMonitor() {
  const round = () =>
    checkJobs().catch((error) =>
      console.error("[jobs] monitor:", reason(error))
    )
  void round()
  setInterval(round, MONITOR_MS).unref()
}

/** A job's saved input, opened; null when none was kept or it can't be read. */
export async function jobInput<I>(job: Job): Promise<I | null> {
  if (!job.input) return null
  try {
    return JSON.parse(await open(job.input)) as I
  } catch {
    return null
  }
}

/** Deletes the saved input of the jobs of `kind` that succeeded: its next step is done. */
export const clearJobInput = (kind: string) =>
  prisma.job.updateMany({
    where: { kind, state: "done", input: { not: null } },
    data: { input: null },
  })

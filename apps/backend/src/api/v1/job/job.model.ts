import { t } from "elysia"

const state = t.Union([
  t.Literal("queued"),
  t.Literal("running"),
  t.Literal("done"),
  t.Literal("failed"),
  t.Literal("cancelled"),
])

const job = t.Object({
  id: t.String(),
  kind: t.String(),
  state,
  target: t.String(),
  /** How far it got, in the kind's own shape. */
  progress: t.Record(t.String(), t.Unknown()),
  error: t.Nullable(t.String()),
  /** Runs so far, counting reruns. */
  attempts: t.Integer(),
  createdAt: t.String(),
  startedAt: t.Nullable(t.String()),
  heartbeatAt: t.String(),
  finishedAt: t.Nullable(t.String()),
})

const log = t.Object({
  id: t.Integer(),
  attempt: t.Integer(),
  at: t.String(),
  level: t.Union([t.Literal("info"), t.Literal("warn"), t.Literal("error")]),
  message: t.String(),
})

export const JobModel = {
  query: t.Object({
    state: t.Optional(state),
    page: t.Optional(t.Integer({ minimum: 1 })),
    size: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
  }),
  id: t.Object({ id: t.String({ format: "uuid" }) }),
  job,
  /** One page of jobs, newest first, and how many jobs are in each state. */
  list: t.Object({
    counts: t.Object({
      queued: t.Integer(),
      running: t.Integer(),
      done: t.Integer(),
      failed: t.Integer(),
      cancelled: t.Integer(),
    }),
    total: t.Integer(),
    page: t.Integer(),
    pageSize: t.Integer(),
    jobs: t.Array(job),
  }),
  /** One job, with the last lines of its log, oldest first. */
  detail: t.Object({
    job,
    logs: t.Array(log),
    /** All its lines, of every attempt; `logs` holds the last ones. */
    logsTotal: t.Integer(),
  }),
  /** How many failed jobs went back in the queue, and how many couldn't. */
  retried: t.Object({ retried: t.Integer(), skipped: t.Integer() }),
  failed: t.Object({ message: t.String() }),
}

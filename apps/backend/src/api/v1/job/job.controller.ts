import { Elysia } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { JobModel } from "./job.model"
import { JobService } from "./job.service"

export const jobController = new Elysia({ prefix: "/job", tags: ["Job"] })
  .use(authPlugin)
  .use(auditPlugin)
  .get("", ({ query }) => JobService.list(query), {
    owner: true,
    query: JobModel.query,
    response: JobModel.list,
    detail: {
      summary:
        "Background jobs, newest first, a page at a time, and how many are in each state (owner only)",
    },
  })
  .get(
    "/:id",
    async ({ params, status }) =>
      (await JobService.get(params.id)) ??
      status(404, { message: "There's no such job." }),
    {
      owner: true,
      params: JobModel.id,
      response: { 200: JobModel.detail, 404: JobModel.failed },
      detail: {
        summary: "One job, with the last 500 lines of its log (owner only)",
      },
    }
  )
  .post(
    "/retry-failed",
    async ({ user, audit }) => {
      const result = await JobService.retryFailed()
      await audit(user, "job.retried-failed", null, result)
      return result
    },
    {
      owner: true,
      response: JobModel.retried,
      detail: {
        summary: "Run every failed job again, oldest first (owner only)",
      },
    }
  )
  .post(
    "/:id/retry",
    async ({ params, user, audit, status }) => {
      const retried = await JobService.retry(params.id)
      if (!retried) return status(404, { message: "There's no such job." })
      if (!retried.ok) return status(409, { message: retried.error })
      await audit(user, "job.retried", retried.job.target, {
        jobId: retried.job.id,
        kind: retried.job.kind,
      })
      return retried.job
    },
    {
      owner: true,
      params: JobModel.id,
      response: {
        200: JobModel.job,
        404: JobModel.failed,
        409: JobModel.failed,
      },
      detail: {
        summary:
          "Run a failed or cancelled job again, from the input it was started with (owner only)",
      },
    }
  )
  .post(
    "/:id/cancel",
    async ({ params, user, audit, status }) => {
      const cancelled = await JobService.cancel(params.id)
      if (!cancelled) return status(404, { message: "There's no such job." })
      if (!cancelled.ok) return status(409, { message: cancelled.error })
      await audit(user, "job.cancelled", cancelled.job.target, {
        jobId: cancelled.job.id,
        kind: cancelled.job.kind,
      })
      return cancelled.job
    },
    {
      owner: true,
      params: JobModel.id,
      response: {
        200: JobModel.job,
        404: JobModel.failed,
        409: JobModel.failed,
      },
      detail: {
        summary:
          "Cancel a queued or running job; a running one stops at its next step (owner only)",
      },
    }
  )

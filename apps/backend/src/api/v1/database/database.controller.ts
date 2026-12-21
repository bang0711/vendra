import { Elysia, t } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { clientIp } from "../../../lib/rate-limit"
import { DatabaseModel } from "./database.model"
import { address, DatabaseService } from "./database.service"

export const databaseController = new Elysia({
  prefix: "/database",
  tags: ["Database"],
})
  .use(authPlugin)
  .use(auditPlugin)
  .get("", () => DatabaseService.current(), {
    owner: true,
    response: DatabaseModel.current,
    detail: { summary: "The database Vendra runs on (no password)" },
  })
  .post(
    "/check",
    async ({ body, user, audit, status }) => {
      const checked = await DatabaseService.check(body.url)
      // Which hosts the owner pointed the server at: it connects wherever it's told.
      await audit(user, "database.checked", address(body.url), {
        result: checked.ok ? checked.state : checked.error,
      })
      return checked.ok
        ? { version: checked.version, state: checked.state }
        : status(422, { message: checked.error })
    },
    {
      owner: true,
      body: DatabaseModel.url,
      response: { 200: DatabaseModel.checked, 422: DatabaseModel.failed },
      detail: {
        summary: "Connect to another database and see if it can take a copy",
      },
    }
  )
  .get("/copy", async () => ({ job: await DatabaseService.job() }), {
    owner: true,
    response: t.Object({ job: t.Nullable(DatabaseModel.job) }),
    detail: { summary: "The copy running now, or the last one" },
  })
  .post(
    "/copy",
    async ({ body, user, audit, status }) => {
      // The copy holds every account's password hash: a stolen session alone mustn't be enough.
      if (!(await DatabaseService.passwordMatches(user.id, body.password))) {
        await audit(user, "database.password-refused", address(body.url), {
          for: "copy",
        })
        return status(403, { message: "That's not your password." })
      }
      const started = await DatabaseService.startCopy(body.url)
      if (!started.ok)
        return status(started.busy ? 409 : 422, { message: started.error })
      await audit(user, "database.copy-started", started.job.target, {
        jobId: started.job.id,
      })
      return status(202, { job: started.job })
    },
    {
      owner: true,
      body: DatabaseModel.copy,
      response: {
        202: t.Object({ job: DatabaseModel.job }),
        403: DatabaseModel.failed,
        409: DatabaseModel.failed,
        422: DatabaseModel.failed,
      },
      detail: {
        summary:
          "Start copying the shop into another database, in the background (needs the owner's password)",
      },
    }
  )
  .post(
    "/copy/cancel",
    async ({ user, audit, status }) => {
      const job = await DatabaseService.cancelCopy()
      if (!job) return status(409, { message: "No copy is running." })
      await audit(user, "database.copy-cancelled", job.target, {
        jobId: job.id,
      })
      return job
    },
    {
      owner: true,
      response: { 200: DatabaseModel.job, 409: DatabaseModel.failed },
      detail: { summary: "Stop the running copy; nothing is kept" },
    }
  )
  .post(
    "/switch",
    async ({ body, user, audit, request, server, status }) => {
      // Like the copy: pointing the shop at another database mustn't take a session alone.
      if (!(await DatabaseService.passwordMatches(user.id, body.password))) {
        await audit(user, "database.password-refused", address(body.url), {
          for: "switch",
        })
        return status(403, { message: "That's not your password." })
      }
      const event = {
        actor: { id: user.id, email: user.email },
        action: "database.switched",
        target: address(body.url),
        ip: clientIp(server, request),
      }
      const switched = await DatabaseService.switchTo(body.url, event)
      if (!switched.ok)
        return status(switched.conflict ? 409 : 422, {
          message: switched.error,
        })
      // Also in this database's log, which stays behind with the old data.
      await audit(user, event.action, event.target)
      // Docker restarts it (restart: unless-stopped), and lib/database-url.ts picks the new
      // database. The delay lets this answer reach the admin first.
      setTimeout(() => process.exit(0), 500)
      return status(202, { restarting: true })
    },
    {
      owner: true,
      body: DatabaseModel.copy,
      response: {
        202: t.Object({ restarting: t.Boolean() }),
        403: DatabaseModel.failed,
        409: DatabaseModel.failed,
        422: DatabaseModel.failed,
      },
      detail: {
        summary:
          "Switch Vendra to the database holding the last finished copy, then restart the backend (needs the owner's password)",
      },
    }
  )

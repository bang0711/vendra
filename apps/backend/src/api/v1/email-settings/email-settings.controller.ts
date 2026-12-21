import { Elysia } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { testEmail } from "../../../lib/emails/test-email"
import { SignInSettingsService } from "../sign-in-settings/sign-in-settings.service"
import { EmailSettingsModel } from "./email-settings.model"
import { EmailSettingsService } from "./email-settings.service"

export const emailSettingsController = new Elysia({
  prefix: "/email-settings",
  tags: ["Email settings"],
})
  .use(authPlugin)
  .use(auditPlugin)
  .get("", () => EmailSettingsService.get(), {
    owner: true,
    response: EmailSettingsModel.settings,
    detail: { summary: "The SMTP server sign-in emails go through" },
  })
  .put(
    "",
    async ({ body, user, audit, status }) => {
      const failed = await EmailSettingsService.update(body)
      if (failed) return status(422, { message: failed.error })
      await audit(user, "settings.email-updated", `${body.host}:${body.port}`, {
        passwordChanged: body.pass !== undefined,
      })
      return EmailSettingsService.get()
    },
    {
      owner: true,
      body: EmailSettingsModel.update,
      response: {
        200: EmailSettingsModel.settings,
        422: EmailSettingsModel.failed,
      },
      detail: {
        summary:
          "Check the SMTP login, then save it (leave out pass to keep it)",
      },
    }
  )
  .delete(
    "",
    async ({ user, audit }) => {
      await EmailSettingsService.reset()
      await audit(user, "settings.email-reset")
      return EmailSettingsService.get()
    },
    {
      owner: true,
      response: EmailSettingsModel.settings,
      detail: { summary: "Go back to the installer's email settings" },
    }
  )
  .post(
    "/test",
    async ({ body, user, audit, status }) => {
      const { appName } = await SignInSettingsService.public()
      const failed = await EmailSettingsService.sendTest(
        body,
        user.email,
        testEmail(appName)
      )
      if (!failed) {
        await audit(
          user,
          "settings.email-test-sent",
          `${body.host}:${body.port}`
        )
        return { sentTo: user.email }
      }
      return status(failed.refused ? 502 : 422, { message: failed.error })
    },
    {
      owner: true,
      body: EmailSettingsModel.update,
      response: {
        200: EmailSettingsModel.sent,
        422: EmailSettingsModel.failed,
        502: EmailSettingsModel.failed,
      },
      detail: {
        summary:
          "Email the signed-in owner through these settings, without saving them",
      },
    }
  )

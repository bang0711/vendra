import { Elysia } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { StorageSettingsModel } from "./storage-settings.model"
import { StorageSettingsService } from "./storage-settings.service"

export const storageSettingsController = new Elysia({
  prefix: "/storage-settings",
  tags: ["Storage settings"],
})
  .use(authPlugin)
  .use(auditPlugin)
  .get("", () => StorageSettingsService.get(), {
    owner: true,
    response: StorageSettingsModel.settings,
    detail: { summary: "Where uploaded files are kept" },
  })
  .put(
    "",
    async ({ body, user, audit, status }) => {
      const failed = await StorageSettingsService.update(body)
      if (failed) return status(422, { message: failed })
      await audit(user, "settings.storage-updated", body.preset || body.kind, {
        kind: body.kind,
        secretChanged: body.secret !== undefined,
      })
      return StorageSettingsService.get()
    },
    {
      owner: true,
      body: StorageSettingsModel.update,
      response: {
        200: StorageSettingsModel.settings,
        422: StorageSettingsModel.failed,
      },
      detail: {
        summary:
          "Check the storage with a test file, then save it (leave out secret to keep it)",
      },
    }
  )
  .delete(
    "",
    async ({ user, audit }) => {
      await StorageSettingsService.reset()
      await audit(user, "settings.storage-reset")
      return StorageSettingsService.get()
    },
    {
      owner: true,
      response: StorageSettingsModel.settings,
      detail: {
        summary: "Go back to the installer's storage (RustFS or disk)",
      },
    }
  )
  .post(
    "/test",
    async ({ body, user, audit, status }) => {
      const failed = await StorageSettingsService.test(body)
      await audit(user, "settings.storage-tested", body.preset || body.kind, {
        ok: !failed,
      })
      return failed ? status(422, { message: failed }) : { ok: true as const }
    },
    {
      owner: true,
      body: StorageSettingsModel.update,
      response: {
        200: StorageSettingsModel.checked,
        422: StorageSettingsModel.failed,
      },
      detail: {
        summary:
          "Save, read and delete a test file with these settings, without saving them",
      },
    }
  )

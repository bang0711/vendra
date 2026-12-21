import { Elysia } from "elysia"

import { auditPlugin, changedFields } from "../../../lib/audit"
import { authPlugin, reloadAuth } from "../../../lib/auth"
import { SignInSettingsModel } from "./sign-in-settings.model"
import { SignInSettingsService } from "./sign-in-settings.service"
import { SocialProviderService } from "./social-provider.service"

export const signInSettingsController = new Elysia({
  prefix: "/sign-in-settings",
  tags: ["Sign-in settings"],
})
  .use(authPlugin)
  .use(auditPlugin)
  .get("/public", () => SignInSettingsService.public(), {
    response: SignInSettingsModel.public,
    detail: {
      summary: "App name and sign-in methods (public, for the sign-in page)",
    },
  })
  .get("", () => SignInSettingsService.get(), {
    owner: true,
    response: SignInSettingsModel.settings,
    detail: { summary: "Sign-in settings" },
  })
  .put(
    "",
    async ({ body, user, audit, status }) => {
      const before = await SignInSettingsService.get()
      const after = await SignInSettingsService.update(body)
      if (!after)
        return status(422, { message: "Keep at least one sign-in method on." })
      await audit(user, "settings.sign-in-updated", null, {
        changed: changedFields(before, after),
      })
      return after
    },
    {
      owner: true,
      body: SignInSettingsModel.update,
      response: {
        200: SignInSettingsModel.settings,
        422: SignInSettingsModel.invalid,
      },
      detail: { summary: "Update sign-in settings" },
    }
  )
  .put(
    "/allowlist",
    async ({ body, user, audit }) => {
      const before = (await SignInSettingsService.get()).allowlist
      const allowlist = await SignInSettingsService.setAllowlist(body.allowlist)
      await audit(user, "user.allowlist-updated", null, {
        added: allowlist.filter((e) => !before.includes(e)),
        removed: before.filter((e) => !allowlist.includes(e)),
      })
      return { allowlist }
    },
    {
      owner: true,
      body: SignInSettingsModel.allowlist,
      response: SignInSettingsModel.allowlist,
      detail: { summary: "Replace the allowlist" },
    }
  )
  .put(
    "/providers/:id",
    async ({ params, body, user, audit, status }) => {
      const provider = await SocialProviderService.saveCredentials(
        params.id,
        body
      )
      if (!provider) return status(422, { message: "Enter the client secret." })
      await reloadAuth() // new keys take effect without a restart
      await audit(user, "settings.provider-keys-saved", params.id)
      return provider
    },
    {
      owner: true,
      params: SignInSettingsModel.providerId,
      body: SignInSettingsModel.credentials,
      response: {
        200: SignInSettingsModel.provider,
        422: SignInSettingsModel.invalid,
      },
      detail: { summary: "Save a social provider's client ID and secret" },
    }
  )
  .delete(
    "/providers/:id",
    async ({ params, user, audit }) => {
      const provider = await SocialProviderService.clearCredentials(params.id)
      await reloadAuth()
      await audit(user, "settings.provider-keys-removed", params.id)
      return provider
    },
    {
      owner: true,
      params: SignInSettingsModel.providerId,
      response: SignInSettingsModel.provider,
      detail: { summary: "Remove a provider's keys saved in admin" },
    }
  )

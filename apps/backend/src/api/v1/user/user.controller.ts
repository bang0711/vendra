import { Elysia } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { SignInSettingsService } from "../sign-in-settings/sign-in-settings.service"
import { UserModel } from "./user.model"
import { UserService } from "./user.service"

export const userController = new Elysia({ prefix: "/user", tags: ["User"] })
  .use(authPlugin)
  .use(auditPlugin)
  // `signedIn`: also answers someone who must change their password, so admin can send them
  // to that page.
  .get(
    "/me",
    async ({ user }) => ({
      ...user,
      owner: await SignInSettingsService.isOwner(user.id),
    }),
    {
      signedIn: true,
      detail: {
        summary:
          "Current user, and whether they own the admin (needs a session cookie)",
      },
    }
  )
  .get("", () => UserService.list(), {
    owner: true,
    response: UserModel.list,
    detail: { summary: "Everyone with an account (owner only)" },
  })
  .post(
    "",
    async ({ body, user, audit, status }) => {
      const created = await UserService.create(body)
      if (!created)
        return status(409, {
          message: "There's already an account with this email.",
        })
      await audit(user, "user.added", created.email)
      return created
    },
    {
      owner: true,
      body: UserModel.create,
      response: { 200: UserModel.account, 409: UserModel.emailTaken },
      detail: {
        summary:
          "Add an account with a password; it must be changed at first sign-in (owner only)",
      },
    }
  )

import { Elysia } from "elysia"

import { authPlugin } from "../../../lib/auth"

export const userController = new Elysia({ prefix: "/user", tags: ["User"] })
  .use(authPlugin)
  // `auth: true`: 401 without a session, else `user` and `session` are in the handler.
  .get("/me", ({ user }) => user, {
    auth: true,
    detail: { summary: "Current user (needs a session cookie)" },
  })

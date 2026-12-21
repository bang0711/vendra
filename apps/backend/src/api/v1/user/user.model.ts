import { t } from "elysia"

const account = t.Object({
  id: t.String(),
  name: t.String(),
  email: t.String(),
  createdAt: t.Date(),
  /** Owns the admin. */
  owner: t.Boolean(),
  /** Still has the password the owner set; must change it before anything else. */
  mustChangePassword: t.Boolean(),
})

export const UserModel = {
  account,
  list: t.Array(account),
  create: t.Object({
    name: t.String({ minLength: 1, maxLength: 80, pattern: "\\S" }),
    email: t.String({ format: "email", maxLength: 254 }),
    // Better Auth's default limits.
    password: t.String({ minLength: 8, maxLength: 128 }),
  }),
  emailTaken: t.Object({ message: t.String() }),
}

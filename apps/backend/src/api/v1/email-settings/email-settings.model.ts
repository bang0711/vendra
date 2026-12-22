import { t } from "elysia"

const smtp = {
  host: t.String({ minLength: 1, maxLength: 253, pattern: "^[A-Za-z0-9.-]+$" }),
  port: t.Integer({ minimum: 1, maximum: 65535 }),
  user: t.String({ maxLength: 500 }),
  from: t.String({ maxLength: 500 }),
}

export const EmailSettingsModel = {
  /** admin: saved on Admin > Email; installer: .env; off: emails only reach the log. */
  settings: t.Object({
    source: t.Union([
      t.Literal("admin"),
      t.Literal("installer"),
      t.Literal("off"),
    ]),
    ...smtp,
    // Empty when off: nothing is set yet.
    host: t.String({ maxLength: 253 }),
    hasPassword: t.Boolean(),
  }),
  /** Leave out `pass` to keep the current password. */
  update: t.Object({ ...smtp, pass: t.Optional(t.String({ maxLength: 500 })) }),
  sent: t.Object({ sentTo: t.String() }),
  failed: t.Object({ message: t.String() }),
}

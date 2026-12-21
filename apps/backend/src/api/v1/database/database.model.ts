import { t } from "elysia"

const url = t.String({
  minLength: 1,
  maxLength: 2000,
  pattern: "^postgres(ql)?://",
})

export const DatabaseModel = {
  /** The database Vendra runs on; no password. */
  current: t.Object({
    version: t.String(),
    host: t.String(),
    name: t.String(),
    sizeBytes: t.Number(),
    tables: t.Integer(),
    /** Can switch from the admin: false outside a Docker install. */
    canSwitch: t.Boolean(),
  }),
  url: t.Object({ url }),
  /** empty: no Vendra shop there (other tables are fine); shop: one with data already. */
  checked: t.Object({
    version: t.String(),
    state: t.Union([t.Literal("empty"), t.Literal("shop")]),
  }),
  copy: t.Object({ url, password: t.String({ minLength: 1, maxLength: 128 }) }),
  /** A copy job: queued, running or finished, with how far it got. */
  job: t.Object({
    id: t.String(),
    state: t.Union([
      t.Literal("queued"),
      t.Literal("running"),
      t.Literal("done"),
      t.Literal("failed"),
      t.Literal("cancelled"),
    ]),
    target: t.String(),
    startedAt: t.Nullable(t.String()),
    finishedAt: t.Nullable(t.String()),
    error: t.Nullable(t.String()),
    /** Finished and kept its URL: the switch needn't ask for it. */
    addressSaved: t.Boolean(),
    table: t.Nullable(t.String()),
    tablesDone: t.Integer(),
    tablesTotal: t.Integer(),
    rowsDone: t.Number(),
    rowsTotal: t.Number(),
  }),
  /** `url` only for a copy that didn't keep it (`addressSaved` false). */
  switch: t.Object({
    url: t.Optional(url),
    password: t.String({ minLength: 1, maxLength: 128 }),
  }),
  failed: t.Object({ message: t.String() }),
}

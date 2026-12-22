import { t } from "elysia"

import { STORAGE_KINDS } from "./storage-settings.constant"

const kind = t.UnionEnum(STORAGE_KINDS)

const fields = {
  kind,
  preset: t.String({ maxLength: 40 }),
  endpoint: t.String({ maxLength: 500 }),
  region: t.String({ maxLength: 100 }),
  bucket: t.String({ maxLength: 255 }),
  accessKey: t.String({ maxLength: 500 }),
}

export const StorageSettingsModel = {
  /** admin: saved on Admin > Storage; installer: the installer's choice, from STORAGE_* in .env. */
  settings: t.Object({
    source: t.Union([t.Literal("admin"), t.Literal("installer")]),
    ...fields,
    hasSecret: t.Boolean(),
    /** Whether the built-in RustFS runs next to this backend. */
    rustfs: t.Boolean(),
  }),
  /** Leave out `secret` to keep the current one. */
  update: t.Object({
    ...fields,
    secret: t.Optional(t.String({ maxLength: 2000 })),
  }),
  checked: t.Object({ ok: t.Literal(true) }),
  failed: t.Object({ message: t.String() }),
}

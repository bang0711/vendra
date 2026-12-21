import { t } from "elysia"

import { ACCENT_PATTERN, MAX_LOGO_BYTES } from "./appearance.constant"

export const AppearanceModel = {
  /** Public: the sign-in page and every admin page use it. */
  appearance: t.Object({
    accent: t.Nullable(t.String()),
    /** The logo's path on the API, changing with each upload; null without one. */
    logo: t.Nullable(t.String()),
  }),
  update: t.Object({
    accent: t.Nullable(t.String({ pattern: ACCENT_PATTERN })),
  }),
  logo: t.Object({ file: t.File({ maxSize: MAX_LOGO_BYTES }) }),
  invalid: t.Object({ message: t.String() }),
}

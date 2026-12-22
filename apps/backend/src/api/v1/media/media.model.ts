import { t } from "elysia"

import { MAX_MEDIA_BYTES } from "./media.constant"

export const MediaModel = {
  media: t.Object({
    id: t.String(),
    /** Where it's served, on the API. */
    url: t.String(),
    type: t.String(),
    size: t.Integer(),
    name: t.String(),
  }),
  upload: t.Object({ file: t.File({ maxSize: MAX_MEDIA_BYTES }) }),
  params: t.Object({ id: t.String({ format: "uuid" }) }),
  failed: t.Object({ message: t.String() }),
}

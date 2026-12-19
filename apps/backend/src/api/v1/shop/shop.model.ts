import { t } from "elysia"

import { SLUG_PATTERN } from "./shop.constant"

const shop = t.Object({
  id: t.String(),
  name: t.String(),
  slug: t.String(),
  createdAt: t.Date(),
})

export const ShopModel = {
  shop,
  list: t.Array(shop),
  create: t.Object({
    name: t.String({ minLength: 1, maxLength: 80, pattern: "\\S" }),
    slug: t.String({ minLength: 3, maxLength: 40, pattern: SLUG_PATTERN }),
  }),
  slugTaken: t.Object({ message: t.String() }),
}

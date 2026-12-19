import { Elysia } from "elysia"

import { authPlugin } from "../../../lib/auth"
import { ShopModel } from "./shop.model"
import { ShopService } from "./shop.service"

export const shopController = new Elysia({ prefix: "/shop", tags: ["Shop"] })
  .use(authPlugin)
  .get("", ({ user }) => ShopService.listOwned(user.id), {
    auth: true,
    response: ShopModel.list,
    detail: { summary: "Shops the current user owns" },
  })
  .post(
    "",
    async ({ body, status, user }) =>
      (await ShopService.create(user.id, body)) ??
      status(409, { message: "This shop address is taken" }),
    {
      auth: true,
      body: ShopModel.create,
      response: { 200: ShopModel.shop, 409: ShopModel.slugTaken },
      detail: { summary: "Create a shop owned by the current user" },
    }
  )

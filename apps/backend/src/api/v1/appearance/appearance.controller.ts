import { Elysia } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { AppearanceModel } from "./appearance.model"
import { AppearanceService } from "./appearance.service"

export const appearanceController = new Elysia({
  prefix: "/appearance",
  tags: ["Appearance"],
})
  .use(authPlugin)
  .use(auditPlugin)
  .get("", () => AppearanceService.get(), {
    response: AppearanceModel.appearance,
    detail: { summary: "The admin's accent color and logo (public)" },
  })
  .get(
    "/logo",
    async ({ status }) => {
      const row = await AppearanceService.logo()
      if (!row?.logo || !row.logoType) return status(404, "No logo")
      return new Response(row.logo, {
        headers: {
          "content-type": row.logoType,
          // The URL changes with each upload (?v=), so a copy never goes stale.
          "cache-control": "public, max-age=31536000, immutable",
          // An SVG opened on its own must not run scripts on this origin.
          "content-security-policy":
            "default-src 'none'; style-src 'unsafe-inline'; sandbox",
          "x-content-type-options": "nosniff",
        },
      })
    },
    { detail: { summary: "The admin's logo image (public)" } }
  )
  .put(
    "",
    async ({ body, user, audit }) => {
      const after = await AppearanceService.setAccent(body.accent)
      await audit(user, "settings.appearance-updated", null, {
        accent: after.accent,
      })
      return after
    },
    {
      owner: true,
      body: AppearanceModel.update,
      response: AppearanceModel.appearance,
      detail: { summary: "Set the accent color (null for the theme's own)" },
    }
  )
  .put(
    "/logo",
    async ({ body, user, audit, status }) => {
      const after = await AppearanceService.setLogo(body.file)
      if (!after)
        return status(422, {
          message: "Choose a PNG, JPEG, WebP or SVG image.",
        })
      await audit(user, "settings.logo-saved", body.file.name)
      return after
    },
    {
      owner: true,
      body: AppearanceModel.logo,
      response: {
        200: AppearanceModel.appearance,
        422: AppearanceModel.invalid,
      },
      detail: {
        summary: "Upload the logo (PNG, JPEG, WebP or SVG, 512 KB at most)",
      },
    }
  )
  .delete(
    "/logo",
    async ({ user, audit }) => {
      const after = await AppearanceService.removeLogo()
      await audit(user, "settings.logo-removed")
      return after
    },
    {
      owner: true,
      response: AppearanceModel.appearance,
      detail: { summary: "Remove the logo: Vendra's shows again" },
    }
  )

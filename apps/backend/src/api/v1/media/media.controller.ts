import { Elysia } from "elysia"

import { auditPlugin } from "../../../lib/audit"
import { authPlugin } from "../../../lib/auth"
import { MediaModel } from "./media.model"
import { MediaService } from "./media.service"

const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

export const mediaController = new Elysia({ prefix: "/media", tags: ["Media"] })
  .use(authPlugin)
  .use(auditPlugin)
  .post(
    "",
    async ({ body, user, audit, status }) => {
      let result
      try {
        result = await MediaService.upload(body.file)
      } catch (error) {
        console.error("[media] upload failed", error)
        return status(502, {
          message: `The storage refused the file. ${reason(error)}`,
        })
      }
      if ("invalid" in result)
        return status(422, {
          message: "Choose a PNG, JPEG, WebP, GIF, AVIF or SVG image.",
        })
      await audit(user, "media.uploaded", result.media.name, {
        id: result.media.id,
      })
      return result.media
    },
    {
      owner: true,
      body: MediaModel.upload,
      response: {
        200: MediaModel.media,
        422: MediaModel.failed,
        502: MediaModel.failed,
      },
      detail: {
        summary:
          "Upload an image (PNG, JPEG, WebP, GIF, AVIF or SVG, 10 MB at most) to the current storage",
      },
    }
  )
  .get(
    "/:id",
    async ({ params, status }) => {
      const found = await MediaService.open(params.id)
      if (!found) return status(404, "Not found")
      const { res, type } = found
      // Uploadcare: a redirect to its CDN.
      if (res.status >= 300 && res.status < 400) return res
      const headers = new Headers(res.headers)
      headers.set("content-type", type)
      // A file's bytes never change under its ID.
      headers.set("cache-control", "public, max-age=31536000, immutable")
      // An SVG opened on its own must not run scripts on this origin.
      headers.set(
        "content-security-policy",
        "default-src 'none'; style-src 'unsafe-inline'; sandbox"
      )
      headers.set("x-content-type-options", "nosniff")
      return new Response(res.body, { headers })
    },
    {
      params: MediaModel.params,
      detail: { summary: "An uploaded file (public)" },
    }
  )
  .delete(
    "/:id",
    async ({ params, user, audit, status }) => {
      const removed = await MediaService.remove(params.id)
      if (!removed) return status(404, { message: "No such file" })
      await audit(user, "media.deleted", removed.name, { id: removed.id })
      return removed
    },
    {
      owner: true,
      params: MediaModel.params,
      response: { 200: MediaModel.media, 404: MediaModel.failed },
      detail: { summary: "Delete an uploaded file from its storage" },
    }
  )

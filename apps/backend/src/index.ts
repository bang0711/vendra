import { cors } from "@elysiajs/cors"
import { openapi } from "@elysiajs/openapi"
import { Elysia } from "elysia"

import { API_V1 } from "./api/prefix"
import { v1 } from "./api/v1"
import { authOpenAPI, trustedOrigins } from "./lib/auth"
import { rateLimiter } from "./lib/rate-limit"

const app = new Elysia()
  .use(cors({ origin: trustedOrigins, credentials: true }))
  .use(rateLimiter)
  .use(
    openapi({
      path: `${API_V1}/docs`,
      // The plugin hands Scalar a relative spec URL, which breaks on a nested path like ours.
      scalar: { url: `${API_V1}/docs/json` },
      documentation: {
        ...authOpenAPI,
        info: { title: "Vendra API", version: "1.0.0" },
      },
    })
  )
  .use(v1)
  .listen(process.env.PORT ?? 3002)

/** The API's route types, for the typed client in packages/api. */
export type App = typeof app

console.log(
  `🦊 API on http://${app.server?.hostname}:${app.server?.port}${API_V1} — docs at ${API_V1}/docs`
)

// First: a database switched to in Admin > Database replaces DATABASE_URL before anything connects.
import "./lib/database-url"

import { cors } from "@elysiajs/cors"
import { openapi } from "@elysiajs/openapi"
import { Elysia } from "elysia"

import { API_V1, AUTH_BASE_PATH } from "./api/prefix"
import { v1 } from "./api/v1"
import { auditWrites, pruneAuditLog } from "./lib/audit"
import { auth, authOpenAPI, trustedOrigins } from "./lib/auth"
import { BRAND_ICON } from "./lib/brand-icon"
import { daily } from "./lib/daily"
import { pruneExpiredSignIns } from "./lib/expired-sign-ins"
import { startJobMonitor } from "./lib/jobs"
import { maintenanceGuard } from "./lib/maintenance"
import { rateLimiter } from "./lib/rate-limit"

const app = new Elysia()
  .use(cors({ origin: trustedOrigins, credentials: true }))
  .use(rateLimiter)
  .use(maintenanceGuard)
  .use(
    auditWrites(AUTH_BASE_PATH, async (headers) => {
      const session = await auth.api.getSession({ headers })
      return session && { id: session.user.id, email: session.user.email }
    })
  )
  .use(
    openapi({
      path: `${API_V1}/docs`,
      // The plugin hands Scalar a relative spec URL, which breaks on a nested path like ours.
      scalar: { url: `${API_V1}/docs/json`, favicon: BRAND_ICON },
      documentation: {
        ...authOpenAPI,
        info: { title: "Vendra API", version: "1.0.0" },
      },
    })
  )
  .use(v1)
  .listen(process.env.PORT ?? 3002)

startJobMonitor()
daily("audit", () => pruneAuditLog())
daily("sign-in", () => pruneExpiredSignIns())

/** The API's route types, for the typed client in packages/api. */
export type App = typeof app

console.log(
  `🦊 API on http://${app.server?.hostname}:${app.server?.port}${API_V1} — docs at ${API_V1}/docs`
)

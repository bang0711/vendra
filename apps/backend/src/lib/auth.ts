import type { ElysiaOpenAPIConfig } from "@elysiajs/openapi"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { openAPI } from "better-auth/plugins"
import { Elysia } from "elysia"

import { API_V1 } from "../api/prefix"
import { prisma } from "./prisma"

export const trustedOrigins = (process.env.TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean)

export const AUTH_BASE_PATH = `${API_V1}/auth`

/** Set from the socket by the auth controller so Better Auth can rate-limit per caller. */
export const CLIENT_IP_HEADER = "x-client-ip"

export const auth = betterAuth({
  basePath: AUTH_BASE_PATH,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  trustedOrigins,
  // On in every env (Better Auth's default is production only); sign-in/sign-up get
  // its stricter built-in rules on top. shortcut: counters live in this process's
  // memory, switch `storage` to "database" or Redis once the API runs on >1 instance.
  rateLimit: { enabled: true, window: 60, max: 100 },
  advanced: { ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] } },
  // Auth routes are listed in the app's Scalar docs instead of a second reference page.
  plugins: [openAPI({ disableDefaultReference: true })],
})

/** `.use(authPlugin)` then `{ auth: true }` on a route: 401 without a session, else `user` + `session`. */
export const authPlugin = new Elysia({ name: "better-auth" }).macro({
  auth: {
    async resolve({ status, request: { headers } }) {
      const session = await auth.api.getSession({ headers })
      if (!session) return status(401)
      return { user: session.user, session: session.session }
    },
  },
})

/** Better Auth's endpoints as OpenAPI paths/components, merged into the app's docs. */
const schema = await auth.api.generateOpenAPISchema()

type Docs = NonNullable<ElysiaOpenAPIConfig["documentation"]>

// Valid OpenAPI at runtime; Better Auth's field types are just looser than openapi-types.
export const authOpenAPI = {
  components: schema.components,
  paths: Object.fromEntries(
    Object.entries(schema.paths).map(([path, ops]) => [
      AUTH_BASE_PATH + path,
      Object.fromEntries(
        Object.entries(ops).map(([method, op]) => [
          method,
          { ...op, tags: ["Auth"] },
        ])
      ),
    ])
  ),
} as Docs

import { emailOTPClient, magicLinkClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

/** Better Auth's browser client: sign-in, sign-up, sign-out. Data calls use `api`. */
export const authClient = createAuthClient({
  // Unset in production: the API is on this page's own origin (see lib/api.ts).
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  basePath: "/api/v1/auth", // the backend's AUTH_BASE_PATH
  fetchOptions: { credentials: "include" },
  plugins: [magicLinkClient(), emailOTPClient()],
})

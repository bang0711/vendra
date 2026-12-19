import type { ElysiaOpenAPIConfig } from "@elysiajs/openapi"
import { betterAuth, type BetterAuthOptions } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { emailOTP, magicLink, openAPI } from "better-auth/plugins"
import { Elysia } from "elysia"

import { AUTH_BASE_PATH } from "../api/prefix"
import { SIGN_IN_ERROR } from "../api/v1/sign-in-settings/sign-in-settings.constant"
import { SignInSettingsService } from "../api/v1/sign-in-settings/sign-in-settings.service"
import { SocialProviderService } from "../api/v1/sign-in-settings/social-provider.service"
import { magicLinkEmail } from "./emails/magic-link"
import { otpEmail } from "./emails/otp"
import { sendMail } from "./mailer"
import { prisma } from "./prisma"
import type { Credentials, SocialProviderId } from "./social-providers"

export const trustedOrigins = (process.env.TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean)

/** Set from the socket by the auth controller so Better Auth can rate-limit per caller. */
export const CLIENT_IP_HEADER = "x-client-ip"

/** The auth routes of the email methods; Admin > Sign-in switches them on and off. */
const EMAIL_METHOD_ROUTES: Record<
  string,
  "password" | "emailCode" | "magicLink"
> = {
  "/sign-in/email": "password",
  "/sign-up/email": "password",
  "/email-otp/send-verification-otp": "emailCode",
  "/sign-in/email-otp": "emailCode",
  "/sign-in/magic-link": "magicLink",
  "/magic-link/verify": "magicLink",
}

/** Routes that email someone; refused up front when that email could never sign in. */
const SENDS_EMAIL = ["/email-otp/send-verification-otp", "/sign-in/magic-link"]

const methodDisabled = () =>
  new APIError("FORBIDDEN", {
    code: SIGN_IN_ERROR.methodDisabled,
    message: "This sign-in method is turned off.",
  })

const signUpRestricted = () =>
  new APIError("FORBIDDEN", {
    code: SIGN_IN_ERROR.signUpRestricted,
    message:
      "This email can't create an account here. Ask an admin to allow it.",
  })

const appName = async () => (await SignInSettingsService.public()).appName

type SocialCredentials = Partial<Record<SocialProviderId, Credentials>>

function createAuth(social: SocialCredentials) {
  // Microsoft: "common" lets both work/school and personal accounts in.
  const socialProviders = Object.fromEntries(
    Object.entries(social).map(([id, creds]) => [
      id,
      id === "microsoft" ? { ...creds, tenantId: "common" } : creds,
    ])
  ) as BetterAuthOptions["socialProviders"]

  return betterAuth({
    basePath: AUTH_BASE_PATH,
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    // Password, email code, magic link or social accounts; Admin > Sign-in turns each on or off
    // (the hook below enforces it). Password is how the first account gets made on a fresh
    // install. shortcut: no "forgot password" flow yet; an email code signs into the same account.
    emailAndPassword: { enabled: true },
    // Each provider needs keys from Admin > Sign-in > Configure, and its redirect URI,
    // ${BETTER_AUTH_URL}/api/v1/auth/callback/<id>, registered in the provider's console.
    socialProviders,
    trustedOrigins,
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-in/social") {
          const provider: unknown = ctx.body?.provider
          const available = await SocialProviderService.available()
          if (!available.includes(provider as SocialProviderId))
            throw methodDisabled()
          return
        }
        const method = EMAIL_METHOD_ROUTES[ctx.path]
        if (!method) return
        if (!(await SignInSettingsService.public())[method])
          throw methodDisabled()
        const email: unknown = ctx.body?.email
        if (
          SENDS_EMAIL.includes(ctx.path) &&
          typeof email === "string" &&
          !(await SignInSettingsService.canSignIn(email))
        )
          throw signUpRestricted()
      }),
    },
    // The real sign-up gate: every new account passes here, whichever method made it.
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (!(await SignInSettingsService.canSignUp(user.email)))
              throw signUpRestricted()
          },
          // shortcut: whoever signs up first on a fresh install owns the admin, so create
          // the owner account right after deploying, before sharing the URL.
          after: async (user) => SignInSettingsService.claimOwner(user.id),
        },
      },
    },
    // On in every env (Better Auth's default is production only); sign-in/sign-up get
    // its stricter built-in rules on top. shortcut: counters live in this process's
    // memory (and restart with reloadAuth), switch `storage` to "database" or Redis once
    // the API runs on >1 instance.
    rateLimit: { enabled: true, window: 60, max: 100 },
    // shortcut: the session cookie is shared because API and admin both run on localhost; on
    // separate subdomains in production, set `advanced.crossSubDomainCookies`.
    advanced: { ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] } },
    plugins: [
      // Auth routes are listed in the app's Scalar docs instead of a second reference page.
      openAPI({ disableDefaultReference: true }),
      magicLink({
        sendMagicLink: async ({ email, url }) =>
          sendMail(email, magicLinkEmail(url, await appName())),
      }),
      emailOTP({
        sendVerificationOTP: async ({ email, otp, type }) =>
          sendMail(email, otpEmail(otp, type, await appName())),
      }),
    ],
  })
}

/** Provider keys saved in admin; none (email methods only) if the database can't be read yet. */
async function loadSocialCredentials(): Promise<SocialCredentials> {
  try {
    return await SocialProviderService.credentials()
  } catch (error) {
    console.error(
      "[auth] couldn't read social providers; starting without them",
      error
    )
    return {}
  }
}

/**
 * The Better Auth instance. Better Auth reads provider keys once, so saving new keys in
 * admin swaps in a fresh instance (`reloadAuth`); always use it as `auth.x` at call time.
 */
export let auth = createAuth(await loadSocialCredentials())

/** Rebuilds `auth` with the current provider keys. */
export async function reloadAuth() {
  auth = createAuth(await SocialProviderService.credentials())
}

/**
 * `.use(authPlugin)` then, on a route, `{ auth: true }`: 401 without a session, else `user` +
 * `session`. `{ owner: true }`: the same, plus 403 unless the user owns the admin.
 */
export const authPlugin = new Elysia({ name: "better-auth" }).macro({
  auth: {
    async resolve({ status, request: { headers } }) {
      const session = await auth.api.getSession({ headers })
      if (!session) return status(401)
      return { user: session.user, session: session.session }
    },
  },
  owner: {
    async resolve({ status, request: { headers } }) {
      const session = await auth.api.getSession({ headers })
      if (!session) return status(401)
      if (!(await SignInSettingsService.isOwner(session.user.id)))
        return status(403, { message: "Only the owner can do this." })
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

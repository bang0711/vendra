import { Elysia } from "elysia"

import type { Prisma } from "../generated/prisma/client"
import { prisma } from "./prisma"
import { clientIp } from "./rate-limit"

/** Who did it: the signed-in user, or null when nobody was signed in. */
export type AuditActor = { id: string; email: string } | null

export type AuditEntry = {
  actor: AuditActor
  /** e.g. "user.added"; admin's config/audit-actions.ts names each one. */
  action: string
  /** What it happened to, for people. Never a secret. */
  target?: string | null
  /** Small facts in the action's own shape. Never a secret. */
  details?: Prisma.InputJsonObject
  ip?: string | null
  /** The email someone tried, when nobody was signed in (a failed sign-in). */
  email?: string | null
}

/**
 * Records an event in the audit log. Never throws: a failed write is logged, and the action it
 * records still stands.
 */
export async function audit(entry: AuditEntry) {
  try {
    await prisma.auditEvent.create({
      data: {
        actorId: entry.actor?.id ?? null,
        actorEmail: entry.actor?.email ?? entry.email ?? null,
        action: entry.action,
        target: entry.target ?? null,
        details: entry.details,
        ip: entry.ip ?? null,
      },
    })
  } catch (error) {
    console.error(`[audit] couldn't record ${entry.action}`, error)
  }
}

/** The top-level fields whose values differ between `before` and `after`, for `details`. */
export const changedFields = (
  before: Record<string, unknown>,
  after: Record<string, unknown>
) =>
  Object.keys(after).filter(
    (key) => JSON.stringify(before[key]) !== JSON.stringify(after[key])
  )

/**
 * `.use(auditPlugin)` gives handlers `audit(user, action, target?, details?)`, which records the
 * caller's IP too. No plugin name: Elysia would dedupe it, and each controller needs its own.
 */
export const auditPlugin = new Elysia().derive(
  { as: "scoped" },
  ({ server, request }) => {
    const ip = clientIp(server, request)
    return {
      audit: (
        actor: AuditActor,
        action: string,
        target?: string | null,
        details?: Prisma.InputJsonObject
      ) => {
        audited.add(request)
        return audit({ actor, action, target, details, ip })
      },
    }
  }
)

// Requests whose route recorded its own event; the safety net below skips them.
const audited = new WeakSet<Request>()

const READS = new Set(["GET", "HEAD", "OPTIONS"])

/**
 * The safety net, mounted once around every route: a write (POST, PUT, PATCH, DELETE) that
 * succeeded for a signed-in user, and whose route recorded no event of its own, is recorded as
 * "api.write" with its method and path. So a new route can't change anything unseen; it should
 * still record a real event (`auditPlugin`), which says what changed. Auth routes are skipped:
 * lib/auth.ts records those.
 */
export const auditWrites = (
  authBasePath: string,
  whoIs: (headers: Headers) => Promise<AuditActor>
) =>
  new Elysia({ name: "audit-writes" }).onAfterResponse(
    { as: "global" },
    async ({ request, server, set }) => {
      if (READS.has(request.method) || audited.has(request)) return
      const { pathname } = new URL(request.url)
      const status = typeof set.status === "number" ? set.status : 200
      if (pathname.startsWith(authBasePath) || status >= 400) return
      const actor = await whoIs(request.headers).catch(() => null)
      if (!actor) return
      await audit({
        actor,
        action: "api.write",
        target: `${request.method} ${pathname}`,
        details: { status },
        ip: clientIp(server, request),
      })
    }
  )

/** How long the audit log keeps an event. */
export const AUDIT_RETENTION_DAYS = 365

const DAY_MS = 24 * 60 * 60 * 1000

/** Deletes events older than AUDIT_RETENTION_DAYS. Resolves with how many went. */
export async function pruneAuditLog(now = Date.now()) {
  const { count } = await prisma.auditEvent.deleteMany({
    where: { at: { lt: new Date(now - AUDIT_RETENTION_DAYS * DAY_MS) } },
  })
  return count
}

/** Prunes the audit log at start, then once a day. */
export function startAuditRetention() {
  const prune = () =>
    pruneAuditLog().catch((error) =>
      console.error("[audit] couldn't prune old events", error)
    )
  void prune()
  setInterval(prune, DAY_MS).unref()
}

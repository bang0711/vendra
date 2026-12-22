import type { Api } from "@workspace/api"

type Data<T extends (...args: never[]) => Promise<{ data: unknown }>> =
  NonNullable<Awaited<ReturnType<T>>["data"]>

/** One page of Admin > Audit log. */
export type AuditList = Data<Api["audit"]["list"]>

/** Who did what, as the audit log lists it. */
export type AuditEvent = AuditList["events"][number]

/**
 * What the log is filtered by: the start of the actions' names. The same list as the backend's
 * AUDIT_AREAS (api/v1/audit/audit.constant.ts); the API client types it as any string.
 */
export type AuditArea =
  "auth" | "user" | "settings" | "database" | "job" | "media" | "api"

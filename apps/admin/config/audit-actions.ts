import { ACCENT_COLORS } from "./accent-colors"

type Details = Record<string, unknown> | null

type AuditActionInfo = {
  label: string
  /** A short line under the label, from the event's details. */
  describe?: (details: Details) => string | null
  /** Something was refused: shown with a Failed badge. */
  failed?: boolean
}

const text = (value: unknown) => (typeof value === "string" ? value : null)

// Sign-in settings fields, as the Sign-in page names them.
const SIGN_IN_FIELDS: Record<string, string> = {
  appName: "app name",
  password: "password",
  emailCode: "email code",
  magicLink: "magic link",
  allowlist: "allowlist",
  providers: "social providers",
}

const via = (details: Details) => {
  const method = text(details?.method)
  return method && `With ${method}`
}

/** How each audit action reads in Admin > Audit log (actions from the backend's lib/audit.ts). */
export const AUDIT_ACTIONS: Record<string, AuditActionInfo> = {
  "auth.signed-in": { label: "Signed in", describe: via },
  "auth.sign-in-failed": {
    label: "Sign-in failed",
    failed: true,
    describe: (details) => {
      const reason = details?.reason
      return [via(details), reason && `refused: ${String(reason)}`]
        .filter(Boolean)
        .join(", ")
    },
  },
  "auth.signed-out": { label: "Signed out" },
  "auth.owner-created": { label: "Created the owner account" },
  "auth.password-changed": { label: "Changed their password" },
  "user.added": { label: "Added a user" },
  "user.allowlist-updated": {
    label: "Changed the allowlist",
    describe: (details) => {
      const list = (key: string) =>
        Array.isArray(details?.[key]) ? (details[key] as unknown[]) : []
      return [
        list("added").length && `Added ${list("added").join(", ")}`,
        list("removed").length && `Removed ${list("removed").join(", ")}`,
      ]
        .filter(Boolean)
        .join("; ")
    },
  },
  "settings.sign-in-updated": {
    label: "Changed the sign-in settings",
    describe: (details) => {
      const changed = Array.isArray(details?.changed) ? details.changed : []
      return changed.length
        ? `Changed: ${changed.map((f) => SIGN_IN_FIELDS[String(f)] ?? String(f)).join(", ")}`
        : "Nothing changed"
    },
  },
  "settings.provider-keys-saved": { label: "Saved a provider's keys" },
  "settings.provider-keys-removed": { label: "Removed a provider's keys" },
  "settings.email-updated": {
    label: "Changed the email server",
    describe: (details) =>
      details?.passwordChanged ? "With a new password" : null,
  },
  "settings.email-reset": {
    label: "Went back to the installer's email settings",
  },
  "settings.email-test-sent": { label: "Sent a test email" },
  "settings.storage-updated": {
    label: "Changed the storage",
    describe: (details) =>
      details?.secretChanged ? "With a new secret key" : null,
  },
  "settings.storage-tested": {
    label: "Tested a storage",
    describe: (details) => (details?.ok ? "It worked" : "It failed"),
  },
  "settings.storage-reset": {
    label: "Went back to the installer's storage",
  },
  "media.uploaded": { label: "Uploaded a file" },
  "media.deleted": { label: "Deleted a file" },
  "settings.appearance-updated": {
    label: "Changed the theme",
    describe: (details) => {
      const accent = text(details?.accent)
      if (!accent) return "Back to the default"
      return ACCENT_COLORS.find((c) => c.value === accent)?.name ?? accent
    },
  },
  "settings.logo-saved": { label: "Uploaded the logo" },
  "settings.logo-removed": { label: "Removed the logo" },
  "database.checked": {
    label: "Checked a database",
    describe: (details) => {
      const result = text(details?.result)
      return result === "empty"
        ? "It can take a copy"
        : result === "shop"
          ? "It holds a shop already"
          : result
    },
  },
  "database.password-refused": {
    label: "Wrong password",
    failed: true,
    describe: (details) =>
      details?.for === "switch"
        ? "When switching databases"
        : "When starting a database copy",
  },
  "database.copy-started": { label: "Started a database copy" },
  "database.copy-cancelled": { label: "Cancelled a database copy" },
  "database.switched": { label: "Switched to another database" },
  "job.retried": { label: "Reran a job" },
  "job.cancelled": { label: "Cancelled a job" },
  "job.retried-failed": {
    label: "Reran every failed job",
    describe: (details) =>
      `${Number(details?.retried ?? 0)} queued again, ${Number(details?.skipped ?? 0)} skipped`,
  },
  "api.write": { label: "Changed something" },
}

/** An action's info; one this admin doesn't know yet shows its name. */
export const auditActionOf = (action: string): AuditActionInfo =>
  AUDIT_ACTIONS[action] ?? { label: action }

import { Cog, Database, type LucideIcon } from "lucide-react"

type JobKind = {
  label: string
  icon: LucideIcon
  /** One line on how far it got, from the kind's own progress; null when there's nothing yet. */
  progress?: (progress: Record<string, unknown>) => string | null
}

const count = (value: unknown) =>
  typeof value === "number" ? value.toLocaleString("en-US") : "0"

/** What each backend job kind is called in Admin > Jobs. */
const JOB_KINDS: Record<string, JobKind> = {
  "database-copy": {
    label: "Database copy",
    icon: Database,
    progress: (p) =>
      p.rowsTotal
        ? `${count(p.rowsDone)} of ${count(p.rowsTotal)} records`
        : null,
  },
}

/** A kind the admin doesn't know yet still shows, under its own name. */
export const jobKindOf = (kind: string): JobKind =>
  JOB_KINDS[kind] ?? { label: kind, icon: Cog }

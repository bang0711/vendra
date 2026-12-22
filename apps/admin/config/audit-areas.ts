import {
  Braces,
  Database,
  Image,
  ListChecks,
  LogIn,
  Settings2,
  UserCog,
  type LucideIcon,
} from "lucide-react"

import type { AuditArea } from "@/lib/audit"

/** The tabs of Admin > Audit log, in order. */
export const AUDIT_AREAS: Record<
  AuditArea,
  { label: string; icon: LucideIcon }
> = {
  auth: { label: "Sign-ins", icon: LogIn },
  user: { label: "Users", icon: UserCog },
  settings: { label: "Settings", icon: Settings2 },
  database: { label: "Database", icon: Database },
  job: { label: "Jobs", icon: ListChecks },
  media: { label: "Files", icon: Image },
  // Writes the safety net caught: routes that record no event of their own.
  api: { label: "Other", icon: Braces },
}

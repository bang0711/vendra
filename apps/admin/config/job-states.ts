import {
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react"
import type { ComponentProps } from "react"

import type { Badge } from "@workspace/ui/components/reui/badge"

import type { JobState } from "@/lib/jobs"

type JobStateInfo = {
  label: string
  icon: LucideIcon
  badge: ComponentProps<typeof Badge>["variant"]
}

/** How each job state is shown, in the order the state tiles list them. */
export const JOB_STATES: Record<JobState, JobStateInfo> = {
  queued: { label: "Queued", icon: Clock, badge: "warning-light" },
  running: { label: "Running", icon: LoaderCircle, badge: "info-light" },
  done: { label: "Succeeded", icon: CircleCheck, badge: "success-light" },
  failed: { label: "Failed", icon: CircleX, badge: "destructive-light" },
  cancelled: { label: "Cancelled", icon: Ban, badge: "secondary" },
}

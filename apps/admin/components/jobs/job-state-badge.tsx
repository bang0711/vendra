import { Badge } from "@workspace/ui/components/reui/badge"

import { JOB_STATES } from "@/config/job-states"
import type { JobState } from "@/lib/jobs"

/** A job's state: Queued, Running, Succeeded, Failed or Cancelled. */
export function JobStateBadge({ state }: { state: JobState }) {
  const { label, icon: Icon, badge } = JOB_STATES[state]
  return (
    <Badge variant={badge}>
      <Icon
        aria-hidden="true"
        className={
          state === "running"
            ? "animate-spin motion-reduce:animate-none"
            : undefined
        }
      />

      {label}
    </Badge>
  )
}

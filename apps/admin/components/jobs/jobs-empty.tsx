import { ArrowRight, ListChecks } from "lucide-react"
import Link from "next/link"

import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"

import { JOB_STATES } from "@/config/job-states"
import type { JobState } from "@/lib/jobs"

/** No jobs at all, or none in the state picked; each with a way on. */
export function JobsEmpty({ state }: { state?: JobState }) {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ListChecks aria-hidden="true" />
        </EmptyMedia>

        <EmptyTitle>
          {state
            ? `No ${JOB_STATES[state].label.toLowerCase()} jobs`
            : "No jobs yet"}
        </EmptyTitle>

        <EmptyDescription>
          {state
            ? "Jobs in this state show up here."
            : "Background work, like copying the shop to another database, shows up here."}
        </EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button
          variant="outline"
          size="sm"
          render={<Link href={state ? "/admin/jobs" : "/admin/database"} />}
          nativeButton={false}
        >
          {state ? "Show all jobs" : "Go to Database"}

          <ArrowRight aria-hidden="true" />
        </Button>
      </EmptyContent>
    </Empty>
  )
}

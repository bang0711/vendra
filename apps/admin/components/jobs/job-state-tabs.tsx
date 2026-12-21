"use client"

import { ListChecks } from "lucide-react"
import { useRouter } from "next/navigation"

import { Badge } from "@workspace/ui/components/reui/badge"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

import { JOB_STATES } from "@/config/job-states"
import type { JobList, JobState } from "@/lib/jobs"

/** Filters the list by state, with how many jobs each state holds; the pick lives in the URL. */
export function JobStateTabs({
  counts,
  current,
}: {
  counts: JobList["counts"]
  current?: JobState
}) {
  const router = useRouter()

  const tabs = [
    {
      value: "all",
      label: "All",
      icon: ListChecks,
      count: Object.values(counts).reduce((sum, n) => sum + n, 0),
      badge: "secondary" as const,
    },
    ...(Object.keys(JOB_STATES) as JobState[]).map((state) => ({
      value: state,
      label: JOB_STATES[state].label,
      icon: JOB_STATES[state].icon,
      count: counts[state],
      // A state's own color only when it holds jobs, so the eye lands on what needs it.
      badge: counts[state] ? JOB_STATES[state].badge : ("secondary" as const),
    })),
  ]

  return (
    // Scrolls sideways on narrow screens. overflow-x alone makes the y axis scroll too, and the
    // active tab's underline hangs 1px below the list, which showed a vertical scrollbar.
    <div className="max-w-full overflow-x-auto overflow-y-hidden pb-1">
      <Tabs
        value={current ?? "all"}
        onValueChange={(value) =>
          router.push(
            value === "all" ? "/admin/jobs" : `/admin/jobs?state=${value}`
          )
        }
      >
        <TabsList variant="line" aria-label="Jobs by state">
          {tabs.map(({ value, label, icon: Icon, count, badge }) => (
            <TabsTrigger key={value} value={value}>
              <Icon aria-hidden="true" />

              {label}

              <Badge variant={badge}>{count.toLocaleString("en-US")}</Badge>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}

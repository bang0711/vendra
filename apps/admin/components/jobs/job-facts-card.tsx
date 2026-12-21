import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { LocalTime } from "@/components/local-time"
import type { JobRow } from "@/lib/jobs"

import { jobDuration } from "./job-columns"
import { JobStateBadge } from "./job-state-badge"

/** When a job was queued, started and finished, how long it took and how often it ran. */
export function JobFactsCard({ job }: { job: JobRow }) {
  const facts = [
    { label: "State", value: <JobStateBadge state={job.state} /> },
    { label: "Queued at", value: <LocalTime iso={job.createdAt} /> },
    {
      label: "Started",
      value: job.startedAt ? <LocalTime iso={job.startedAt} /> : "Not yet",
    },
    {
      label: "Finished",
      value: job.finishedAt ? <LocalTime iso={job.finishedAt} /> : "Not yet",
    },
    { label: "Duration", value: jobDuration(job) ?? "—" },
    { label: "Attempts", value: job.attempts },
    { label: "Last heartbeat", value: <LocalTime iso={job.heartbeatAt} /> },
    { label: "Job ID", value: <span className="break-all">{job.id}</span> },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
          {facts.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>

              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

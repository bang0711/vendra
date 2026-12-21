import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

import type { JobDetail } from "@/lib/jobs"

import { JobLogView } from "./job-log-view"

/** The lines a job wrote as it ran: each step, never each row. */
export function JobLogCard({ detail }: { detail: JobDetail }) {
  const { logs, logsTotal } = detail

  return (
    <Card>
      <CardHeader>
        <CardTitle>Log</CardTitle>

        <CardDescription>
          {logsTotal > logs.length
            ? `The last ${logs.length.toLocaleString("en-US")} of ${logsTotal.toLocaleString("en-US")} lines.`
            : "Each step the job took, as it ran."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {logs.length ? (
          <JobLogView lines={logs} />
        ) : (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyTitle>No log lines</EmptyTitle>

              <EmptyDescription>
                {detail.job.state === "queued"
                  ? "Lines show up here once the job starts."
                  : "This job ran before jobs kept a log."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </CardContent>
    </Card>
  )
}

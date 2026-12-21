import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { jobKindOf } from "@/config/job-kinds"
import type { JobRow } from "@/lib/jobs"

import { CopyJobProgress } from "./copy-job-progress"

/** How far a job got: a database copy's own view, or the kind's one-line summary. */
export function JobProgressCard({ job }: { job: JobRow }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress</CardTitle>
      </CardHeader>

      <CardContent>
        {job.kind === "database-copy" ? (
          <CopyJobProgress job={job} />
        ) : (
          <p className="text-sm text-muted-foreground">
            {jobKindOf(job.kind).progress?.(job.progress) ?? "—"}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

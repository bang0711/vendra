import type { ColumnDef } from "@tanstack/react-table"

import type { DataGridFeatures } from "@workspace/ui/components/reui/data-grid/data-grid"

import { LocalTime } from "@/components/local-time"
import { jobKindOf } from "@/config/job-kinds"
import { formatDuration } from "@/lib/format-duration"
import type { JobRow } from "@/lib/jobs"

import { JobStateBadge } from "./job-state-badge"

/** How long a finished job ran; empty while it waits or runs. */
export const jobDuration = (job: JobRow) =>
  job.startedAt && job.finishedAt
    ? formatDuration(Date.parse(job.finishedAt) - Date.parse(job.startedAt))
    : null

/** The columns of the Admin > Jobs list. */
export const JOB_COLUMNS: ColumnDef<DataGridFeatures, JobRow>[] = [
  {
    id: "job",
    header: "Job",
    size: 280,
    cell: ({ row }) => {
      const { label, icon: Icon } = jobKindOf(row.original.kind)
      return (
        <div className="flex min-w-0 items-center gap-2">
          <Icon
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />

          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{label}</span>

            <span className="truncate text-xs text-muted-foreground">
              {row.original.target}
            </span>
          </div>
        </div>
      )
    },
  },
  {
    id: "state",
    header: "State",
    size: 130,
    cell: ({ row }) => <JobStateBadge state={row.original.state} />,
  },
  {
    id: "progress",
    header: "Progress",
    size: 240,
    cell: ({ row }) => {
      const job = row.original
      const text =
        job.state === "failed"
          ? job.error
          : jobKindOf(job.kind).progress?.(job.progress)
      return (
        <span className="block truncate text-muted-foreground">
          {text ?? (job.state === "running" ? "Starting…" : "—")}
        </span>
      )
    },
  },
  {
    id: "createdAt",
    header: "Queued at",
    size: 200,
    cell: ({ row }) => <LocalTime iso={row.original.createdAt} />,
  },
  {
    id: "duration",
    header: "Duration",
    size: 110,
    cell: ({ row }) => jobDuration(row.original) ?? "—",
  },
]

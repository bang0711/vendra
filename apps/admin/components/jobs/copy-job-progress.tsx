import { Check } from "lucide-react"

import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@workspace/ui/components/progress"

import type { CopyJobProgress, JobRow } from "@/lib/jobs"

const PHASES = {
  preparing: "Setting up the new database",
  copying: "Copying rows",
  checking: "Checking the copy against the original",
}

const count = (n: number) => n.toLocaleString("en-US")

const percent = (done: number, total: number) =>
  total ? Math.round((done / total) * 100) : null

/** A database copy: how far it got overall, its step, and each table's rows. */
export function CopyJobProgress({ job }: { job: JobRow }) {
  const p = job.progress as CopyJobProgress
  const rowsDone = p.rowsDone ?? 0
  const rowsTotal = p.rowsTotal ?? 0
  const tables = p.tables ?? []
  const label =
    job.state === "done"
      ? "Copied and checked"
      : p.phase
        ? `${PHASES[p.phase]}${p.table ? `: ${p.table}` : ""}`
        : job.state === "queued"
          ? "Waiting for its turn"
          : "Starting"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Progress
          value={job.state === "done" ? 100 : percent(rowsDone, rowsTotal)}
        >
          <ProgressLabel>{label}</ProgressLabel>

          <ProgressValue />
        </Progress>

        <p className="text-xs text-muted-foreground">
          {`${count(rowsDone)} of ${count(rowsTotal)} rows`}
        </p>
      </div>

      {tables.length > 0 && (
        <ul className="flex flex-col divide-y rounded-lg border">
          {tables.map((table, index) => (
            <li
              key={table.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-3 py-2.5 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate font-medium">{table.name}</span>

                {index < (p.tablesDone ?? 0) && (
                  <Check
                    className="size-4 shrink-0 text-success"
                    aria-label="Copied"
                  />
                )}
              </span>

              <span className="text-xs text-muted-foreground tabular-nums">
                {`${count(table.copied)} / ${count(table.rows)}`}
              </span>

              <Progress
                className="col-span-2"
                value={percent(table.copied, table.rows) ?? 100}
                aria-label={`${table.name} copied`}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

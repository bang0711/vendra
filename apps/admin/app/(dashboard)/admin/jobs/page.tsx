import type { Metadata } from "next"

import { AutoRefresh } from "@/components/jobs/auto-refresh"
import { JobStateTabs } from "@/components/jobs/job-state-tabs"
import { JobsEmpty } from "@/components/jobs/jobs-empty"
import { JobsTable } from "@/components/jobs/jobs-table"
import { RetryFailedButton } from "@/components/jobs/retry-failed-button"
import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { JOB_STATES } from "@/config/job-states"
import { api } from "@/lib/api"
import type { JobState } from "@/lib/jobs"

export const metadata: Metadata = { title: "Jobs" }

const isState = (value: unknown): value is JobState =>
  typeof value === "string" && value in JOB_STATES

const positive = (value: unknown) => {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : undefined
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const query = await searchParams
  const state = isState(query.state) ? query.state : undefined
  const size = positive(query.size)
  const { data, error } = await api.job.list({
    state,
    page: positive(query.page),
    size: size && Math.min(size, 100),
  })

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Background work: what waits, runs, succeeded or failed."
      />

      {data ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <JobStateTabs counts={data.counts} current={state} />

            {data.counts.failed > 0 && (
              <RetryFailedButton count={data.counts.failed} />
            )}
          </div>

          {data.total ? <JobsTable list={data} /> : <JobsEmpty state={state} />}

          <AutoRefresh active={data.counts.queued + data.counts.running > 0} />
        </div>
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the jobs." />
      )}
    </>
  )
}

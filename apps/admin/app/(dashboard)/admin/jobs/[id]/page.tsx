import { CircleAlert } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Alert, AlertDescription } from "@workspace/ui/components/reui/alert"

import { AutoRefresh } from "@/components/jobs/auto-refresh"
import { JobActions } from "@/components/jobs/job-actions"
import { JobFactsCard } from "@/components/jobs/job-facts-card"
import { JobLogCard } from "@/components/jobs/job-log-card"
import { JobProgressCard } from "@/components/jobs/job-progress-card"
import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { jobKindOf } from "@/config/job-kinds"
import { api } from "@/lib/api"
import { jobActive } from "@/lib/jobs"

export const metadata: Metadata = { title: "Job" }

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { data, error } = await api.job.get(id)

  if (error?.status === 404 || error?.status === 422) notFound()
  if (!data)
    return error?.status === 403 ? (
      <OwnerOnlyNotice />
    ) : (
      <LoadError message="Couldn't load this job." />
    )

  const { job } = data
  return (
    <>
      <PageHeader
        title={jobKindOf(job.kind).label}
        description={job.target}
        back={{ href: "/admin/jobs", label: "All jobs" }}
        action={<JobActions job={job} />}
      />

      <div className="flex flex-col gap-6">
        {job.error && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />

            <AlertDescription>{job.error}</AlertDescription>
          </Alert>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <JobProgressCard job={job} />

            <JobLogCard detail={data} />
          </div>

          <JobFactsCard job={job} />
        </div>
      </div>

      <AutoRefresh active={jobActive(job)} />
    </>
  )
}

import type { Metadata } from "next"

import { AuditAreaTabs } from "@/components/audit/audit-area-tabs"
import { AuditEmpty } from "@/components/audit/audit-empty"
import { AuditTable } from "@/components/audit/audit-table"
import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { AUDIT_AREAS } from "@/config/audit-areas"
import { api } from "@/lib/api"
import type { AuditArea } from "@/lib/audit"

export const metadata: Metadata = { title: "Audit log" }

const isArea = (value: unknown): value is AuditArea =>
  typeof value === "string" && value in AUDIT_AREAS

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
  const area = isArea(query.area) ? query.area : undefined
  const size = positive(query.size)
  const { data, error } = await api.audit.list({
    area,
    page: positive(query.page),
    size: size && Math.min(size, 100),
  })

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Who signed in, and who changed what in this admin, over the last year."
      />

      {data ? (
        <div className="flex flex-col gap-4">
          <AuditAreaTabs current={area} />

          {data.total ? <AuditTable list={data} /> : <AuditEmpty area={area} />}
        </div>
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the audit log." />
      )}
    </>
  )
}

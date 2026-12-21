"use client"

import { useTable, type PaginationState } from "@tanstack/react-table"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
} from "@workspace/ui/components/reui/data-grid/data-grid"
import { DataGridPagination } from "@workspace/ui/components/reui/data-grid/data-grid-pagination"
import { DataGridTable } from "@workspace/ui/components/reui/data-grid/data-grid-table"

import type { JobList } from "@/lib/jobs"

import { JOB_COLUMNS } from "./job-columns"

/** One page of jobs, newest first; paging goes through the URL, a row opens its page. */
export function JobsTable({ list }: { list: JobList }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const pagination: PaginationState = {
    pageIndex: list.page - 1,
    pageSize: list.pageSize,
  }

  const table = useTable({
    features: dataGridFeatures,
    data: list.jobs,
    columns: JOB_COLUMNS,
    getRowId: (job) => job.id,
    manualPagination: true,
    rowCount: list.total,
    state: { pagination },
    onPaginationChange: (update) => {
      const next = typeof update === "function" ? update(pagination) : update
      const params = new URLSearchParams(searchParams)
      params.set("page", String(next.pageIndex + 1))
      params.set("size", String(next.pageSize))
      router.push(`${pathname}?${params}`)
    },
  })

  return (
    <DataGrid
      table={table}
      recordCount={list.total}
      onRowClick={(job) => router.push(`/admin/jobs/${job.id}`)}
    >
      <DataGridContainer>
        <DataGridTable />
      </DataGridContainer>

      <DataGridPagination sizes={[10, 20, 50]} />
    </DataGrid>
  )
}

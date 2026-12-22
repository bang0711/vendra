"use client"

import { useTable, type PaginationState } from "@tanstack/react-table"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
} from "@workspace/ui/components/reui/data-grid/data-grid"
import { DataGridPagination } from "@workspace/ui/components/reui/data-grid/data-grid-pagination"
import { DataGridScrollArea } from "@workspace/ui/components/reui/data-grid/data-grid-scroll-area"
import { DataGridTable } from "@workspace/ui/components/reui/data-grid/data-grid-table"

import type { AuditList } from "@/lib/audit"

import { AUDIT_COLUMNS } from "./audit-columns"

/** One page of the audit log, newest first; paging goes through the URL. */
export function AuditTable({ list }: { list: AuditList }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const pagination: PaginationState = {
    pageIndex: list.page - 1,
    pageSize: list.pageSize,
  }

  const table = useTable({
    features: dataGridFeatures,
    data: list.events,
    columns: AUDIT_COLUMNS,
    getRowId: (event) => event.id,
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
    <DataGrid table={table} recordCount={list.total}>
      <DataGridContainer>
        {/* Wider than the page on smaller screens: the columns scroll sideways. */}
        <DataGridScrollArea orientation="horizontal">
          <DataGridTable />
        </DataGridScrollArea>
      </DataGridContainer>

      <DataGridPagination sizes={[20, 50, 100]} />
    </DataGrid>
  )
}

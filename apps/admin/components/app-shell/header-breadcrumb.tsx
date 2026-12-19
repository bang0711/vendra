"use client"

import { usePathname } from "next/navigation"
import { Fragment } from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb"

import { getNavTrail } from "@/lib/navigation"

export function HeaderBreadcrumb() {
  const trail = getNavTrail(usePathname())
  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList>
        {trail.map((label, i) => (
          <Fragment key={label}>
            {i > 0 && <BreadcrumbSeparator />}

            <BreadcrumbItem>
              <BreadcrumbPage className="truncate">{label}</BreadcrumbPage>
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

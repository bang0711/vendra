import { ScrollText } from "lucide-react"
import Link from "next/link"

import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"

import { AUDIT_AREAS } from "@/config/audit-areas"
import type { AuditArea } from "@/lib/audit"

/** Nothing recorded yet, or nothing in the area picked; each with a way on. */
export function AuditEmpty({ area }: { area?: AuditArea }) {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ScrollText aria-hidden="true" />
        </EmptyMedia>

        <EmptyTitle>
          {area
            ? `Nothing under ${AUDIT_AREAS[area].label.toLowerCase()} yet`
            : "Nothing recorded yet"}
        </EmptyTitle>

        <EmptyDescription>
          Sign-ins and every change to users, settings, the database and jobs
          are recorded here.
        </EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button
          variant="outline"
          size="sm"
          render={<Link href={area ? "/admin/audit-log" : "/admin/users"} />}
          nativeButton={false}
        >
          {area ? "Show everything" : "Go to Users"}
        </Button>
      </EmptyContent>
    </Empty>
  )
}

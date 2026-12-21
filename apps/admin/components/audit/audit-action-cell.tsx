import { Badge } from "@workspace/ui/components/reui/badge"

import { auditActionOf } from "@/config/audit-actions"
import type { AuditEvent } from "@/lib/audit"

/** What happened: the action's label, a Failed badge when it was refused, and its details. */
export function AuditActionCell({ event }: { event: AuditEvent }) {
  const { label, describe, failed } = auditActionOf(event.action)
  const line = describe?.(event.details)

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate font-medium">{label}</span>

        {failed && <Badge variant="destructive-light">Failed</Badge>}
      </div>

      {line && (
        <span className="truncate text-xs text-muted-foreground">{line}</span>
      )}
    </div>
  )
}

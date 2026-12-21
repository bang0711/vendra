import type { ColumnDef } from "@tanstack/react-table"

import type { DataGridFeatures } from "@workspace/ui/components/reui/data-grid/data-grid"

import { LocalTime } from "@/components/local-time"
import type { AuditEvent } from "@/lib/audit"

import { AuditActionCell } from "./audit-action-cell"

const muted = (value: string | null, empty = "—") => (
  <span className="block truncate text-muted-foreground">{value ?? empty}</span>
)

/** The columns of Admin > Audit log. */
export const AUDIT_COLUMNS: ColumnDef<DataGridFeatures, AuditEvent>[] = [
  {
    id: "at",
    header: "When",
    size: 200,
    cell: ({ row }) => <LocalTime iso={row.original.at} />,
  },
  {
    id: "who",
    header: "Who",
    size: 220,
    // A failed sign-in has no account: its email is the one that was tried.
    cell: ({ row }) => (
      <span className="block truncate">
        {row.original.actorEmail ?? "Unknown"}
      </span>
    ),
  },
  {
    id: "what",
    header: "What",
    size: 300,
    cell: ({ row }) => <AuditActionCell event={row.original} />,
  },
  {
    id: "target",
    header: "On",
    size: 220,
    cell: ({ row }) => muted(row.original.target),
  },
  {
    id: "ip",
    header: "IP address",
    size: 140,
    cell: ({ row }) => muted(row.original.ip),
  },
]

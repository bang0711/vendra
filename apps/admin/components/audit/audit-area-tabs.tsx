"use client"

import { ScrollText } from "lucide-react"
import { useRouter } from "next/navigation"

import { ScrollArea, ScrollBar } from "@workspace/ui/components/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

import { AUDIT_AREAS } from "@/config/audit-areas"
import type { AuditArea } from "@/lib/audit"

const TABS = [
  { value: "all", label: "All", icon: ScrollText },
  ...(Object.keys(AUDIT_AREAS) as AuditArea[]).map((area) => ({
    value: area,
    ...AUDIT_AREAS[area],
  })),
]

/** Filters the log by area; the pick lives in the URL. */
export function AuditAreaTabs({ current }: { current?: AuditArea }) {
  const router = useRouter()

  return (
    // Scrolls sideways on narrow screens. pb-3 holds the active tab's underline (it hangs below
    // the list) clear of the 10px scrollbar, and keeps the y axis from scrolling.
    <ScrollArea className="max-w-full">
      <div className="w-max pb-3">
        <Tabs
          value={current ?? "all"}
          onValueChange={(value) =>
            router.push(
              value === "all"
                ? "/admin/audit-log"
                : `/admin/audit-log?area=${value}`
            )
          }
        >
          <TabsList variant="line" aria-label="Audit log by area">
            {TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value}>
                <Icon aria-hidden="true" />

                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}

"use client"

import { SidebarRail } from "@workspace/ui/components/sidebar"

// Drops the native `title` shadcn ships on the rail: tooltips go through TooltipAction, never `title`.
// Client side on purpose: an `undefined` prop sent from a server component is dropped,
// so the override would never reach SidebarRail.
export function AppSidebarRail() {
  return <SidebarRail title={undefined} />
}

import { cookies } from "next/headers"
import type { ReactNode } from "react"

import { AppShell } from "@/components/app-shell/app-shell"

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false"
  return <AppShell defaultOpen={defaultOpen}>{children}</AppShell>
}

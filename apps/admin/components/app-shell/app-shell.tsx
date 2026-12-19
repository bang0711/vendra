import type { ReactNode } from "react"

import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"

import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"
import type { SessionUser } from "./nav-user"

/** `defaultOpen` comes from the `sidebar_state` cookie, so a reload keeps the rail as it was. */
export function AppShell({
  defaultOpen,
  user,
  children,
}: {
  defaultOpen: boolean
  user: SessionUser
  children: ReactNode
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={user} />

      <SidebarInset className="min-w-0">
        <AppHeader />

        <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

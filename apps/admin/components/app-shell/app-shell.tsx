import type { ReactNode } from "react"

import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"

import type { SidebarVariant } from "@/lib/sidebar-variant"

import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"
import type { SessionUser } from "./nav-user"
import type { Brand } from "./sidebar-brand"

/** `defaultOpen` comes from the `sidebar_state` cookie, so a reload keeps the rail as it was. */
export function AppShell({
  defaultOpen,
  user,
  brand,
  variant,
  children,
}: {
  defaultOpen: boolean
  user: SessionUser
  brand: Brand
  /** Each person's sidebar layout (Admin > Appearance). */
  variant: SidebarVariant
  children: ReactNode
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={user} brand={brand} variant={variant} />

      <SidebarInset className="min-w-0">
        <AppHeader />

        <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

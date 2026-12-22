import type { ReactNode } from "react"

import { ScrollArea } from "@workspace/ui/components/scroll-area"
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
    // The shell is exactly the screen's height and only the page scrolls, inside the panel: the
    // header stays put, and the inset and floating panels keep their edges and margins.
    <SidebarProvider defaultOpen={defaultOpen} className="h-svh">
      <AppSidebar user={user} brand={brand} variant={variant} />

      <SidebarInset className="min-w-0 overflow-hidden">
        <AppHeader />

        {/* flex-col lets the viewport shrink to the panel and scroll; min-h-full lets a short
            page (a placeholder) still fill it. */}
        <ScrollArea className="flex min-h-0 flex-1 flex-col">
          <main className="flex min-h-full min-w-0 flex-col gap-6 p-4 md:p-6">
            {children}
          </main>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  )
}

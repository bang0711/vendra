import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
} from "@workspace/ui/components/sidebar"

import { NAV_FOOTER, NAV_GROUPS } from "@/config/navigation"
import type { SidebarVariant } from "@/lib/sidebar-variant"

import { AppSidebarRail } from "./app-sidebar-rail"
import { NavGroup } from "./nav-group"
import { NavItem } from "./nav-item"
import { NavUser, type SessionUser } from "./nav-user"
import { SidebarBrand, type Brand } from "./sidebar-brand"

export function AppSidebar({
  user,
  brand,
  variant,
}: {
  user: SessionUser
  brand: Brand
  variant: SidebarVariant
}) {
  return (
    <Sidebar collapsible="icon" variant={variant}>
      <SidebarHeader>
        <SidebarBrand brand={brand} />
      </SidebarHeader>

      <SidebarContent role="navigation" aria-label="Primary">
        {NAV_GROUPS.map((group, i) => (
          <NavGroup key={group.label ?? i} group={group} />
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {NAV_FOOTER.map((item) => (
            <NavItem
              key={item.href}
              title={item.title}
              href={item.href}
              icon={<item.icon aria-hidden="true" />}
            />
          ))}
        </SidebarMenu>

        <NavUser user={user} />
      </SidebarFooter>

      {/* Mouse-only edge strip; the header trigger is the keyboard path. */}
      <AppSidebarRail />
    </Sidebar>
  )
}

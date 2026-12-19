import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
} from "@workspace/ui/components/sidebar"

import type { NavGroup as NavGroupType } from "@/config/navigation"

import { NavItem } from "./nav-item"

export function NavGroup({ group }: { group: NavGroupType }) {
  return (
    <SidebarGroup>
      {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}

      <SidebarGroupContent>
        <SidebarMenu>
          {group.items.map((item) => (
            <NavItem
              key={item.href}
              title={item.title}
              href={item.href}
              icon={<item.icon aria-hidden="true" />}
            />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

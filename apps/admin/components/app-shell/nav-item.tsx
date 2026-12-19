"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"

import { isActive } from "@/lib/navigation"

// Client only for `usePathname`. The icon arrives rendered: a component (a function) cannot
// be passed from a server component to a client one.
export function NavItem({
  title,
  href,
  icon,
}: {
  title: string
  href: string
  icon: ReactNode
}) {
  const pathname = usePathname()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link href={href} />}
        isActive={isActive(pathname, href)}
        tooltip={title}
      >
        {icon}

        <span>{title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

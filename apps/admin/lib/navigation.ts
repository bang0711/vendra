import { NAV_FOOTER, NAV_GROUPS, type NavGroup } from "@/config/navigation"

/** `/` matches only itself; other items also match their sub-pages. */
export function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`)
}

/** Breadcrumb labels for a path, e.g. ["Storefront", "Theme"]. */
export function getNavTrail(pathname: string): string[] {
  const groups: NavGroup[] = [...NAV_GROUPS, { items: NAV_FOOTER }]
  for (const group of groups) {
    const item = group.items.find((i) => isActive(pathname, i.href))
    if (item) return group.label ? [group.label, item.title] : [item.title]
  }
  return []
}

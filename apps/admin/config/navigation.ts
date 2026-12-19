import {
  FileText,
  House,
  Package,
  Palette,
  PanelsTopLeft,
  ReceiptText,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavItem = { title: string; href: string; icon: LucideIcon }
export type NavGroup = { label?: string; items: NavItem[] }

export const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { title: "Home", href: "/", icon: House },
      { title: "Orders", href: "/orders", icon: ReceiptText },
      { title: "Products", href: "/products", icon: Package },
      { title: "Customers", href: "/customers", icon: Users },
    ],
  },
  {
    label: "Storefront",
    items: [
      { title: "Theme", href: "/storefront/theme", icon: Palette },
      { title: "Pages", href: "/storefront/pages", icon: FileText },
      {
        title: "Navigation",
        href: "/storefront/navigation",
        icon: PanelsTopLeft,
      },
    ],
  },
]

export const NAV_FOOTER: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
]

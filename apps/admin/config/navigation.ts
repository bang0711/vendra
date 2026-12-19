import {
  FileText,
  House,
  KeyRound,
  Package,
  Palette,
  PanelsTopLeft,
  ReceiptText,
  Settings,
  SunMoon,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavItem = { title: string; href: string; icon: LucideIcon }
export type NavGroup = { label?: string; items: NavItem[] }

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Shop",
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
  {
    // This admin app itself, not the shop.
    label: "Admin",
    items: [
      { title: "Sign-in", href: "/admin/sign-in", icon: KeyRound },
      { title: "Appearance", href: "/admin/appearance", icon: SunMoon },
    ],
  },
]

export const NAV_FOOTER: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
]

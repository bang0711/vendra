import {
  Database,
  FileText,
  House,
  KeyRound,
  ListChecks,
  Mail,
  Package,
  Palette,
  PanelsTopLeft,
  ReceiptText,
  ScrollText,
  Settings,
  SunMoon,
  UserCog,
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
      { title: "Users", href: "/admin/users", icon: UserCog },
      { title: "Sign-in", href: "/admin/sign-in", icon: KeyRound },
      { title: "Email", href: "/admin/email", icon: Mail },
      { title: "Database", href: "/admin/database", icon: Database },
      { title: "Jobs", href: "/admin/jobs", icon: ListChecks },
      { title: "Audit log", href: "/admin/audit-log", icon: ScrollText },
      { title: "Appearance", href: "/admin/appearance", icon: SunMoon },
    ],
  },
]

export const NAV_FOOTER: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
]

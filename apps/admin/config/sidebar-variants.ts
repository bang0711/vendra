import type { SidebarVariant } from "@/lib/sidebar-variant"

/** How Admin > Appearance names each sidebar layout. */
export const SIDEBAR_VARIANT_OPTIONS: {
  value: SidebarVariant
  title: string
  description: string
}[] = [
  {
    value: "sidebar",
    title: "Standard",
    description: "Attached to the edge",
  },
  {
    value: "floating",
    title: "Floating",
    description: "A panel with space around it",
  },
  {
    value: "inset",
    title: "Inset",
    description: "The page sits on the sidebar",
  },
]

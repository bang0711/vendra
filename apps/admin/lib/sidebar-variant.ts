/** The sidebar layouts Admin > Appearance offers, kept per person in a cookie. */
export const SIDEBAR_VARIANTS = ["sidebar", "floating", "inset"] as const

export type SidebarVariant = (typeof SIDEBAR_VARIANTS)[number]

export const SIDEBAR_VARIANT_COOKIE = "sidebar_variant"

/** The cookie's value as a variant; the standard sidebar when it's missing or unknown. */
export const sidebarVariantOf = (value: string | undefined): SidebarVariant =>
  SIDEBAR_VARIANTS.find((v) => v === value) ?? "sidebar"

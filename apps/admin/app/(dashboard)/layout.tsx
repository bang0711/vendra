import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"

import { AppShell } from "@/components/app-shell/app-shell"
import { getAppearance } from "@/lib/get-appearance"
import { getPublicSignInSettings } from "@/lib/public-sign-in-settings"
import { getUser } from "@/lib/session"
import { SIDEBAR_VARIANT_COOKIE, sidebarVariantOf } from "@/lib/sidebar-variant"

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  // proxy.ts only checks that a cookie exists; this asks the backend whether it is valid.
  const user = await getUser()
  if (!user) redirect("/sign-in")
  // Added by the owner with a temporary password: replace it before anything else.
  if (user.mustChangePassword) redirect("/change-password")
  const [jar, { appName }, { logo }] = await Promise.all([
    cookies(),
    getPublicSignInSettings(),
    getAppearance(),
  ])
  const defaultOpen = jar.get("sidebar_state")?.value !== "false"
  const variant = sidebarVariantOf(jar.get(SIDEBAR_VARIANT_COOKIE)?.value)
  return (
    <AppShell
      defaultOpen={defaultOpen}
      user={{ name: user.name, email: user.email, image: user.image }}
      brand={{ name: appName, logo }}
      variant={variant}
    >
      {children}
    </AppShell>
  )
}

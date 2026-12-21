import { redirect } from "next/navigation"
import type { ReactNode } from "react"

import { AuthShell } from "@/components/auth/auth-shell"
import { getAppearance } from "@/lib/get-appearance"
import { getPublicSignInSettings } from "@/lib/public-sign-in-settings"
import { getUser } from "@/lib/session"

export default async function AuthLayout({
  children,
}: {
  children: ReactNode
}) {
  if (await getUser()) redirect("/")
  const [{ appName }, { logo }] = await Promise.all([
    getPublicSignInSettings(),
    getAppearance(),
  ])
  return (
    <AuthShell appName={appName} logo={logo}>
      {children}
    </AuthShell>
  )
}

import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthShell } from "@/components/auth/auth-shell"
import { ChangePasswordPanel } from "@/components/auth/change-password-panel"
import { getAppearance } from "@/lib/get-appearance"
import { getPublicSignInSettings } from "@/lib/public-sign-in-settings"
import { getUser } from "@/lib/session"

export const metadata: Metadata = { title: "Change your password" }

/** Where someone the owner added lands until they replace the password they were given. */
export default async function ChangePasswordPage() {
  const user = await getUser()
  if (!user) redirect("/sign-in")
  if (!user.mustChangePassword) redirect("/")
  const [{ appName }, { logo }] = await Promise.all([
    getPublicSignInSettings(),
    getAppearance(),
  ])
  return (
    <AuthShell appName={appName} logo={logo}>
      <ChangePasswordPanel />
    </AuthShell>
  )
}

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"

import { AppShell } from "@/components/app-shell/app-shell"
import { getUser } from "@/lib/session"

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
  const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false"
  return (
    <AppShell
      defaultOpen={defaultOpen}
      user={{ name: user.name, email: user.email, image: user.image }}
    >
      {children}
    </AppShell>
  )
}

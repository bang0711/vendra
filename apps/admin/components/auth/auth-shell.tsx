import type { ReactNode } from "react"

import { AppBrand } from "./app-brand"
import { AuthBackdrop } from "./auth-backdrop"

/** The auth pages' frame: the logo above one centered card, over a decorative backdrop. */
export function AuthShell({
  appName,
  logo,
  children,
}: {
  appName: string
  logo: string | null
  children: ReactNode
}) {
  return (
    <div className="relative isolate flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <AuthBackdrop />

      <AppBrand appName={appName} logo={logo} />

      <main className="flex w-full max-w-sm flex-col">{children}</main>
    </div>
  )
}

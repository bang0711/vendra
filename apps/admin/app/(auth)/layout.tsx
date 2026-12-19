import { redirect } from "next/navigation"
import type { ReactNode } from "react"

import { AppBrand } from "@/components/auth/app-brand"
import { BrandPanel } from "@/components/auth/brand-panel"
import { getPublicSignInSettings } from "@/lib/public-sign-in-settings"
import { getUser } from "@/lib/session"

export default async function AuthLayout({
  children,
}: {
  children: ReactNode
}) {
  if (await getUser()) redirect("/")
  const { appName } = await getPublicSignInSettings()
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <main className="flex flex-col gap-6 p-6 md:p-10">
        <AppBrand appName={appName} />

        <div className="flex flex-1 items-center justify-center">
          {children}
        </div>
      </main>

      <BrandPanel appName={appName} />
    </div>
  )
}

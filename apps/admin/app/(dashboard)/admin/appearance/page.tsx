import type { Metadata } from "next"
import { cookies } from "next/headers"

import { BrandCard } from "@/components/appearance/brand-card"
import { SidebarCard } from "@/components/appearance/sidebar-card"
import { ThemeCard } from "@/components/appearance/theme-card"
import { LoadError } from "@/components/load-error"
import { PageHeader } from "@/components/page-header"
import { api } from "@/lib/api"
import { getUser } from "@/lib/session"
import { SIDEBAR_VARIANT_COOKIE, sidebarVariantOf } from "@/lib/sidebar-variant"

export const metadata: Metadata = { title: "Appearance" }

export default async function Page() {
  const [user, appearance, jar] = await Promise.all([
    getUser(),
    api.appearance.get(),
    cookies(),
  ])
  return (
    <>
      <PageHeader
        title="Appearance"
        description="Your own mode and sidebar, and the theme and logo everyone sees."
      />

      <div className="flex flex-col gap-8">
        <ThemeCard />

        <SidebarCard
          initial={sidebarVariantOf(jar.get(SIDEBAR_VARIANT_COOKIE)?.value)}
        />

        {/* Only the owner sets the brand; everyone else just gets it. */}
        {user?.owner &&
          (appearance.data ? (
            <BrandCard initial={appearance.data} />
          ) : (
            <LoadError message="Couldn't load the brand settings." />
          ))}
      </div>
    </>
  )
}

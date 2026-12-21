import type { Metadata } from "next"

import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { SignInSettingsForm } from "@/components/sign-in-settings/sign-in-settings-form"
import { api } from "@/lib/api"
import { getAppearance } from "@/lib/get-appearance"

export const metadata: Metadata = { title: "Sign-in" }

export default async function Page() {
  const [{ data, error }, { logo }] = await Promise.all([
    api.signInSettings.get(),
    getAppearance(),
  ])
  return (
    <>
      <PageHeader
        title="Sign-in"
        description="Choose how people sign in to this admin. Who can get an account is on Team."
      />

      {data ? (
        <SignInSettingsForm initial={data} logo={logo} />
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the sign-in settings." />
      )}
    </>
  )
}

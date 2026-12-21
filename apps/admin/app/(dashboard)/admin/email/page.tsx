import type { Metadata } from "next"

import { EmailSettingsForm } from "@/components/email-settings/email-settings-form"
import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { api } from "@/lib/api"

export const metadata: Metadata = { title: "Email" }

export default async function Page() {
  const { data, error } = await api.emailSettings.get()
  return (
    <>
      <PageHeader
        title="Email"
        description="The server that sends sign-in codes and links."
      />

      {data ? (
        <EmailSettingsForm initial={data} />
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the email settings." />
      )}
    </>
  )
}

import type { Metadata } from "next"

import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { StorageSettingsForm } from "@/components/storage-settings/storage-settings-form"
import { api } from "@/lib/api"

export const metadata: Metadata = { title: "Storage" }

export default async function Page() {
  const { data, error } = await api.storageSettings.get()
  return (
    <>
      <PageHeader
        title="Storage"
        description="Where product images and other uploaded files are kept."
      />

      {data ? (
        <StorageSettingsForm initial={data} />
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the storage settings." />
      )}
    </>
  )
}

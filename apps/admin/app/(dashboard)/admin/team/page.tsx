import type { Metadata } from "next"

import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { AccessCard } from "@/components/team/access-card"
import { AddUserDialog } from "@/components/team/add-user-dialog"
import { UserList } from "@/components/team/user-list"
import { api } from "@/lib/api"

export const metadata: Metadata = { title: "Team" }

export default async function Page() {
  const [users, settings] = await Promise.all([
    api.user.list(),
    api.signInSettings.get(),
  ])
  const { data, error } = users
  return (
    <>
      <PageHeader
        title="Team"
        description="Everyone who can sign in to this admin, and who can get an account."
        action={data && data.length > 1 ? <AddUserDialog /> : undefined}
      />

      {data ? (
        <div className="flex flex-col gap-8">
          <UserList users={data} />

          {settings.data ? (
            <AccessCard initial={settings.data.allowlist} />
          ) : (
            <LoadError message="Couldn't load the allowlist." />
          )}
        </div>
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the team." />
      )}
    </>
  )
}

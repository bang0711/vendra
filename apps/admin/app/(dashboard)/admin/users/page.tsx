import type { Metadata } from "next"

import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { AddUserDialog } from "@/components/users/add-user-dialog"
import { UserList } from "@/components/users/user-list"
import { api } from "@/lib/api"

export const metadata: Metadata = { title: "Users" }

export default async function Page() {
  const { data, error } = await api.user.list()
  return (
    <>
      <PageHeader
        title="Users"
        description="Everyone who can sign in to this admin."
        action={data && data.length > 1 ? <AddUserDialog /> : undefined}
      />

      {data ? (
        <UserList users={data} />
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the users." />
      )}
    </>
  )
}

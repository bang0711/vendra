import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { ItemGroup } from "@workspace/ui/components/item"

import type { Account } from "@/lib/users"

import { AddUserDialog } from "./add-user-dialog"
import { UserRow } from "./user-row"

/** Everyone with an account; with only the owner so far, an invitation to add someone. */
export function UserList({ users }: { users: Account[] }) {
  return (
    <div className="flex flex-col gap-6">
      <ItemGroup>
        {users.map((user) => (
          <UserRow key={user.id} user={user} />
        ))}
      </ItemGroup>

      {users.length <= 1 && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>Only you so far</EmptyTitle>

            <EmptyDescription>
              Add the people who help run the shop. They sign in with a
              temporary password and choose their own.
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <AddUserDialog />
          </EmptyContent>
        </Empty>
      )}
    </div>
  )
}

import { ItemGroup } from "@workspace/ui/components/item"

import type { Account } from "@/lib/users"

import { UserRow } from "./user-row"

/** Everyone with an account. */
export function UserList({ users }: { users: Account[] }) {
  return (
    <ItemGroup>
      {users.map((user) => (
        <UserRow key={user.id} user={user} />
      ))}
    </ItemGroup>
  )
}

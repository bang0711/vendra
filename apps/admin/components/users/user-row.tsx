import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import { Badge } from "@workspace/ui/components/reui/badge"

import { initials } from "@/lib/initials"
import type { Account } from "@/lib/users"

/** One person with an account: name, email, and whether they're the owner or still new. */
export function UserRow({ user }: { user: Account }) {
  return (
    <Item variant="outline" role="listitem">
      <ItemMedia>
        <Avatar>
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{user.name}</ItemTitle>

        <ItemDescription>{user.email}</ItemDescription>
      </ItemContent>

      <ItemActions>
        {user.owner && <Badge variant="primary-light">Owner</Badge>}

        {user.mustChangePassword && (
          <Badge variant="warning-light">Temporary password</Badge>
        )}
      </ItemActions>
    </Item>
  )
}

import type { LucideIcon } from "lucide-react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import { Badge } from "@workspace/ui/components/reui/badge"

/** One end of a copy: the database's name, its server, and which end it is. */
export function DatabaseTile({
  address,
  icon: Icon,
  badge,
}: {
  /** "host:port / name". */
  address: string
  icon: LucideIcon
  badge: { label: string; variant: "secondary" | "primary-light" }
}) {
  const [host, name] = address.split(" / ")

  return (
    <Item variant="outline" className="min-w-0 flex-nowrap">
      <ItemMedia variant="icon">
        <Icon aria-hidden="true" />
      </ItemMedia>

      <ItemContent className="min-w-0">
        <ItemTitle className="w-full truncate">{name || host}</ItemTitle>

        <ItemDescription className="truncate">{host}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </ItemActions>
    </Item>
  )
}

import type { ReactNode } from "react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import { Switch } from "@workspace/ui/components/switch"

/** An on/off choice as an outlined row: icon, title and description, Switch on the right. */
export function ToggleItem({
  id,
  icon,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  id: string
  icon: ReactNode
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">{icon}</ItemMedia>

      <ItemContent>
        <ItemTitle id={`${id}-title`}>{title}</ItemTitle>

        <ItemDescription id={`${id}-description`}>
          {description}
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <Switch
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          checked={checked}
          onCheckedChange={onCheckedChange}
        />
      </ItemActions>
    </Item>
  )
}

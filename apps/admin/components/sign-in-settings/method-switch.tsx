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

/**
 * One sign-in method with its on/off switch. `unavailable` replaces the description and keeps
 * the switch off; `badge` and `action` (e.g. a Configure button) sit beside the title/switch.
 */
export function MethodSwitch({
  id,
  icon,
  title,
  description,
  checked,
  onCheckedChange,
  unavailable,
  badge,
  action,
}: {
  id: string
  icon: ReactNode
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  unavailable?: string
  badge?: ReactNode
  action?: ReactNode
}) {
  return (
    <Item variant="outline" role="listitem">
      <ItemMedia variant="icon">{icon}</ItemMedia>

      <ItemContent>
        <ItemTitle id={`${id}-title`}>
          {title}

          {badge}
        </ItemTitle>

        <ItemDescription id={`${id}-description`}>
          {unavailable ?? description}
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        {action}

        <Switch
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
          checked={checked && !unavailable}
          onCheckedChange={onCheckedChange}
          disabled={Boolean(unavailable)}
        />
      </ItemActions>
    </Item>
  )
}

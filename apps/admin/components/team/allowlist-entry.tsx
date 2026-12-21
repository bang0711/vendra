import { Globe, Mail, X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

/** One allowlist row: an address or a whole domain, with a button to take it off. */
export function AllowlistEntry({
  entry,
  onRemove,
  disabled,
}: {
  entry: string
  onRemove: () => void
  disabled?: boolean
}) {
  const domain = entry.startsWith("@")
  const Icon = domain ? Globe : Mail

  return (
    <Item variant="outline" size="sm" role="listitem">
      <ItemMedia variant="icon">
        <Icon aria-hidden="true" />
      </ItemMedia>

      <ItemContent className="min-w-0">
        <ItemTitle className="w-full truncate">{entry}</ItemTitle>

        <ItemDescription>
          {domain ? `Everyone at ${entry.slice(1)}` : "This address only"}
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <TooltipAction label="Remove">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${entry}`}
            onClick={onRemove}
            disabled={disabled}
          >
            <X aria-hidden="true" />
          </Button>
        </TooltipAction>
      </ItemActions>
    </Item>
  )
}

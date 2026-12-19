import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

import { SOCIAL_PROVIDERS } from "@/config/social-providers"
import type { SocialProviderId } from "@/lib/sign-in-settings"

/**
 * One provider's button. `iconOnly` for a row of several providers: the name moves to the
 * tooltip and the accessible name.
 */
export function SocialButton({
  provider,
  iconOnly,
  pending,
  disabled,
  onClick,
}: {
  provider: SocialProviderId
  iconOnly: boolean
  pending: boolean
  disabled: boolean
  onClick: () => void
}) {
  const { name, icon: Icon } = SOCIAL_PROVIDERS[provider]
  const label = `Continue with ${name}`

  return (
    <TooltipAction label={iconOnly ? label : undefined}>
      <Button
        type="button"
        variant="outline"
        className={iconOnly ? "flex-1" : "w-full"}
        disabled={disabled}
        onClick={onClick}
        aria-label={iconOnly ? label : undefined}
      >
        {pending ? <Spinner aria-hidden="true" /> : <Icon />}

        {!iconOnly && label}
      </Button>
    </TooltipAction>
  )
}

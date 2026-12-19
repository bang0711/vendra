import { Badge } from "@workspace/ui/components/reui/badge"

import { SOCIAL_PROVIDERS } from "@/config/social-providers"
import type { SocialProvider } from "@/lib/sign-in-settings"

import { MethodSwitch } from "./method-switch"
import { ProviderCredentialsDialog } from "./provider-credentials-dialog"

/** A social provider: on/off, where its keys come from, and Configure. */
export function ProviderRow({
  provider,
  enabled,
  onEnabledChange,
  onProviderChange,
}: {
  provider: SocialProvider
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onProviderChange: (provider: SocialProvider) => void
}) {
  const { name, icon: Icon } = SOCIAL_PROVIDERS[provider.id]

  return (
    <MethodSwitch
      id={`provider-${provider.id}`}
      icon={<Icon />}
      title={name}
      description={`Sign in with a ${name} account.`}
      unavailable={
        provider.configured
          ? undefined
          : `Add a client ID and secret to offer ${name}.`
      }
      badge={
        !provider.configured && (
          <Badge variant="warning-light">Not set up</Badge>
        )
      }
      checked={enabled}
      onCheckedChange={onEnabledChange}
      action={
        <ProviderCredentialsDialog
          provider={provider}
          onSaved={onProviderChange}
        />
      }
    />
  )
}

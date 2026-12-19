import type { ComponentProps, ComponentType } from "react"

import { DiscordIcon } from "@/components/auth/discord-icon"
import { FacebookIcon } from "@/components/auth/facebook-icon"
import { GithubIcon } from "@/components/auth/github-icon"
import { GoogleIcon } from "@/components/auth/google-icon"
import { MicrosoftIcon } from "@/components/auth/microsoft-icon"
import type { SocialProviderId } from "@/lib/sign-in-settings"

export type SocialProviderInfo = {
  name: string
  icon: ComponentType<ComponentProps<"svg">>
  /** Where the client ID and secret are created. */
  consoleUrl: string
  consoleName: string
}

export const SOCIAL_PROVIDERS: Record<SocialProviderId, SocialProviderInfo> = {
  google: {
    name: "Google",
    icon: GoogleIcon,
    consoleUrl: "https://console.cloud.google.com/apis/credentials",
    consoleName: "Google Cloud Console",
  },
  github: {
    name: "GitHub",
    icon: GithubIcon,
    consoleUrl: "https://github.com/settings/developers",
    consoleName: "GitHub Developer settings",
  },
  microsoft: {
    name: "Microsoft",
    icon: MicrosoftIcon,
    consoleUrl:
      "https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade",
    consoleName: "Microsoft Entra admin center",
  },
  facebook: {
    name: "Facebook",
    icon: FacebookIcon,
    consoleUrl: "https://developers.facebook.com/apps/",
    consoleName: "Meta for Developers",
  },
  discord: {
    name: "Discord",
    icon: DiscordIcon,
    consoleUrl: "https://discord.com/developers/applications",
    consoleName: "Discord Developer Portal",
  },
}

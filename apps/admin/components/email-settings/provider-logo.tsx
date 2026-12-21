import Image from "next/image"

import { cn } from "@workspace/ui/lib/utils"

import type { SmtpPreset } from "@/config/smtp-presets"

/** A provider's logo in a small tile; logos with a dark-mode version switch with the theme. */
export function ProviderLogo({ logo }: { logo: SmtpPreset["logo"] }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
      {typeof logo === "object" && "light" in logo ? (
        <>
          <Image
            src={logo.light}
            alt=""
            width={20}
            height={20}
            className={cn("size-5", logo.dark && "dark:hidden")}
          />

          {logo.dark && (
            <Image
              src={logo.dark}
              alt=""
              width={20}
              height={20}
              className="hidden size-5 dark:block"
            />
          )}
        </>
      ) : (
        <LogoIcon icon={logo} />
      )}
    </span>
  )
}

function LogoIcon({
  icon: Icon,
}: {
  icon: Exclude<SmtpPreset["logo"], { light: string }>
}) {
  return <Icon aria-hidden="true" className="size-4" />
}

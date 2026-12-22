import type { LucideIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

/** A provider's logo: files in the app's public/brands (`dark` for dark mode), or a plain icon
 * when there's no logo to use. */
export type Logo = { light: string; dark?: string } | LucideIcon

/** A provider's logo in a small tile; logos with a dark-mode version switch with the theme. */
export function ProviderLogo({ logo: Logo }: { logo: Logo }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
      {typeof Logo === "object" && "light" in Logo ? (
        <>
          {/* Small SVGs: nothing for an image optimizer to do. */}
          <img
            src={Logo.light}
            alt=""
            width={20}
            height={20}
            className={cn("size-5", Logo.dark && "dark:hidden")}
          />

          {Logo.dark && (
            <img
              src={Logo.dark}
              alt=""
              width={20}
              height={20}
              className="hidden size-5 dark:block"
            />
          )}
        </>
      ) : (
        <Logo aria-hidden="true" className="size-4" />
      )}
    </span>
  )
}

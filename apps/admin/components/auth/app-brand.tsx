import { Logo } from "@workspace/ui/components/logo"

import { DEFAULT_APP_NAME } from "@/lib/sign-in-settings"

/** The Vendra logo, or the app's own name once an admin renamed it. */
export function AppBrand({ appName }: { appName: string }) {
  if (appName === DEFAULT_APP_NAME)
    return <Logo className="h-7 self-start" markClassName="text-brand" />
  return (
    <span className="self-start text-xl font-semibold tracking-tight">
      {appName}
    </span>
  )
}

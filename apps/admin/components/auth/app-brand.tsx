import { Logo } from "@workspace/ui/components/logo"

import { CustomLogo } from "@/components/appearance/custom-logo"
import { DEFAULT_APP_NAME } from "@/lib/sign-in-settings"

/**
 * The owner's logo, else Vendra's; with the app's own name beside it once an admin renamed it
 * (a renamed app without a logo shows just the name).
 */
export function AppBrand({
  appName,
  logo,
}: {
  appName: string
  logo: string | null
}) {
  const renamed = appName !== DEFAULT_APP_NAME
  return (
    <div className="flex items-center gap-3">
      {logo ? (
        <CustomLogo path={logo} className="h-8" />
      ) : (
        !renamed && <Logo className="h-7" markClassName="text-brand" />
      )}

      {renamed && (
        <span className="text-xl font-semibold tracking-tight">{appName}</span>
      )}
    </div>
  )
}

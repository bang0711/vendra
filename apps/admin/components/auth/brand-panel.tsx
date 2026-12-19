import { Logo } from "@workspace/ui/components/logo"

import { DEFAULT_APP_NAME } from "@/lib/sign-in-settings"

/** The raspberry half of the auth pages; decoration only, hidden below `lg`. */
export function BrandPanel({ appName }: { appName: string }) {
  return (
    <aside
      aria-hidden="true"
      className="hidden flex-col items-center justify-center gap-8 bg-brand p-10 text-brand-foreground lg:flex"
    >
      {appName === DEFAULT_APP_NAME ? (
        <Logo variant="symbol" className="h-40" />
      ) : (
        <p className="max-w-md text-center text-4xl font-semibold tracking-tight">
          {appName}
        </p>
      )}

      <p className="max-w-xs text-center text-2xl font-semibold tracking-tight">
        Your shop, run from one place.
      </p>
    </aside>
  )
}

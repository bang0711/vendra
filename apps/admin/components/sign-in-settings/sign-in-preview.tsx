import { AppBrand } from "@/components/auth/app-brand"
import { SignInPanel } from "@/components/auth/sign-in-panel"
import type { PublicSignInSettings } from "@/lib/sign-in-settings"

/**
 * The real sign-in page with unsaved settings applied. `inert` keeps it a picture: nothing
 * in it can be clicked, focused or read out, so it can't start a real sign-in.
 */
export function SignInPreview({
  settings,
  logo,
}: {
  settings: PublicSignInSettings
  logo: string | null
}) {
  return (
    <section className="flex flex-col gap-3">
      <header className="flex flex-col gap-1">
        <h2 className="text-sm font-medium">Preview</h2>

        <p className="text-sm text-muted-foreground">
          The sign-in page with your changes, before you save them.
        </p>
      </header>

      <div
        inert
        className="flex flex-col items-center gap-6 rounded-xl border bg-muted/40 p-6"
      >
        <AppBrand appName={settings.appName} logo={logo} />

        <div className="flex w-full flex-col">
          <SignInPanel settings={settings} />
        </div>
      </div>
    </section>
  )
}

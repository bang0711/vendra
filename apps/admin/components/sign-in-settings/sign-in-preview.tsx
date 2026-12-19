import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { AppBrand } from "@/components/auth/app-brand"
import { SignInPanel } from "@/components/auth/sign-in-panel"
import type { PublicSignInSettings } from "@/lib/sign-in-settings"

/**
 * The real sign-in panel with unsaved settings applied. `inert` keeps it a picture: nothing
 * in it can be clicked, focused or read out, so it can't start a real sign-in.
 */
export function SignInPreview({
  settings,
}: {
  settings: PublicSignInSettings
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview</CardTitle>

        <CardDescription>
          The sign-in page with your changes, before you save them.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div
          inert
          className="flex flex-col gap-8 rounded-lg border bg-background p-6"
        >
          <AppBrand appName={settings.appName} />

          <SignInPanel settings={settings} />
        </div>
      </CardContent>
    </Card>
  )
}

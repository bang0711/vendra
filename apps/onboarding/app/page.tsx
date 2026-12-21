import { Logo } from "@workspace/ui/components/logo"

import { InstallWizard } from "@/components/install/install-wizard"
import { SetupNotice } from "@/components/install/setup-notice"
import { SettingsForm } from "@/components/settings/settings-form"
import { currentSettings } from "@/lib/current-settings"
import { DEV, installDir, isInstalled } from "@/lib/install-dir"

// Reads the install folder on every visit.
export const dynamic = "force-dynamic"

// Dev: port 8080, so the test install's Caddy doesn't need port 80.
const DEFAULTS = {
  adminUrl: DEV ? "http://admin.localhost:8080" : "http://admin.localhost",
  storefrontUrl: DEV ? "http://shop.localhost:8080" : "http://shop.localhost",
}

export default async function Page() {
  const dir = installDir()
  const installed = dir ? await isInstalled(dir) : false

  return (
    <main className="flex min-h-svh flex-col items-center gap-8 p-6 md:p-10">
      <Logo className="h-7" markClassName="text-brand" />

      {!dir ? (
        <SetupNotice />
      ) : installed ? (
        <SettingsForm
          current={await currentSettings(dir, DEFAULTS.storefrontUrl)}
        />
      ) : (
        <InstallWizard defaults={DEFAULTS} />
      )}
    </main>
  )
}

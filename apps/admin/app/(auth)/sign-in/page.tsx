import type { Metadata } from "next"

import { SignInPanel } from "@/components/auth/sign-in-panel"
import { authErrorMessage } from "@/lib/auth-errors"
import { getPublicSignInSettings } from "@/lib/public-sign-in-settings"

export const metadata: Metadata = { title: "Sign in" }

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const [{ error }, settings] = await Promise.all([
    searchParams,
    getPublicSignInSettings(),
  ])

  return <SignInPanel error={authErrorMessage(error)} settings={settings} />
}

"use client"

import { useState } from "react"

import { useAuthAction } from "@/hooks/use-auth-action"
import { authClient } from "@/lib/auth-client"
import type { SocialProviderId } from "@/lib/sign-in-settings"

import { FormError } from "./form-error"
import { SocialButton } from "./social-button"

/**
 * Sign-in with each enabled provider; new users get an account on the way back. Full
 * "Continue with X" buttons for one or two providers, a row of icons for more.
 */
export function SocialButtons({
  providers,
}: {
  providers: SocialProviderId[]
}) {
  const { pending, error, run } = useAuthAction()
  const [current, setCurrent] = useState<SocialProviderId | null>(null)
  const iconOnly = providers.length > 2

  function signIn(provider: SocialProviderId) {
    const { origin } = window.location
    setCurrent(provider)
    void run(() =>
      authClient.signIn.social({
        provider,
        callbackURL: `${origin}/`,
        errorCallbackURL: `${origin}/sign-in`,
      })
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className={iconOnly ? "flex gap-2" : "flex flex-col gap-2"}>
        {providers.map((provider) => (
          <SocialButton
            key={provider}
            provider={provider}
            iconOnly={iconOnly}
            pending={pending && current === provider}
            disabled={pending}
            onClick={() => signIn(provider)}
          />
        ))}
      </div>

      <FormError message={error} />
    </div>
  )
}

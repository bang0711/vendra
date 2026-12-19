"use client"

import { useState } from "react"

import type { SentEmail } from "@/lib/sign-in-email"
import type { PublicSignInSettings } from "@/lib/sign-in-settings"

import { AuthPanel } from "./auth-panel"
import { AuthSwitch } from "./auth-switch"
import { FormError } from "./form-error"
import { OrDivider } from "./or-divider"
import { OtpCodeForm } from "./otp-code-form"
import { SentActions } from "./sent-actions"
import { SignInForm } from "./sign-in-form"
import { SignUpForm } from "./sign-up-form"
import { SocialButtons } from "./social-buttons"

/**
 * Sign-in: pick a method, then (for an emailed code or link) finish from the email. With
 * password sign-in on, it also switches to a sign-up form. On a fresh install (no owner yet)
 * it opens on that form, to create the owner account.
 * `error`: the message for a failed magic link or Google redirect, if any.
 * `settings`: the app's name and what Admin > Sign-in has switched on; only those are shown.
 */
export function SignInPanel({
  error,
  settings,
}: {
  error?: string | null
  settings: PublicSignInSettings
}) {
  const firstRun = !settings.hasOwner && settings.password
  const [mode, setMode] = useState<"sign-in" | "sign-up">(
    firstRun ? "sign-up" : "sign-in"
  )
  const [sent, setSent] = useState<SentEmail | null>(null)
  // Bumped on "Resend" so the code form starts over: empty slots, no old error.
  const [round, setRound] = useState(0)

  if (sent) {
    const to = <span className="font-medium text-foreground">{sent.email}</span>
    return (
      <AuthPanel
        title="Check your email"
        description={
          sent.method === "code" ? (
            <>Enter the 6-digit code we sent to {to}.</>
          ) : (
            <>Open the link we sent to {to}. It expires in 5 minutes.</>
          )
        }
      >
        {sent.method === "code" && (
          <OtpCodeForm key={round} email={sent.email} />
        )}

        <SentActions
          sent={sent}
          onBack={() => setSent(null)}
          onResent={() => setRound((n) => n + 1)}
        />
      </AuthPanel>
    )
  }

  if (mode === "sign-up")
    return (
      <AuthPanel
        title={firstRun ? "Create the owner account" : "Create your account"}
        description={
          firstRun
            ? `Welcome to ${settings.appName}. This first account owns the admin and decides who else can sign in.`
            : `Sign up for ${settings.appName} with your email and a password.`
        }
      >
        <SignUpForm />

        <AuthSwitch
          question="Already have an account?"
          action="Sign in"
          onClick={() => setMode("sign-in")}
        />
      </AuthPanel>
    )

  const social = settings.social.length > 0
  const email = settings.password || settings.emailCode || settings.magicLink
  return (
    <AuthPanel
      title={`Sign in to ${settings.appName}`}
      description={
        social && email
          ? "Continue with a social account or your email."
          : social
            ? "Continue with a social account."
            : "Continue with your email."
      }
    >
      <FormError message={error} />

      {social && <SocialButtons providers={settings.social} />}

      {social && email && <OrDivider />}

      {email && <SignInForm settings={settings} onSent={setSent} />}

      {settings.password && (
        <AuthSwitch
          question="New here?"
          action="Create an account"
          onClick={() => setMode("sign-up")}
        />
      )}
    </AuthPanel>
  )
}

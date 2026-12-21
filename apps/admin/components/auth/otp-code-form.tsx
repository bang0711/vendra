"use client"

import { useState, type FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@workspace/ui/components/input-otp"

import { useAfterSignIn } from "@/hooks/use-after-sign-in"
import { useAuthAction } from "@/hooks/use-auth-action"
import { authClient } from "@/lib/auth-client"

import { FormError } from "./form-error"
import { SubmitButton } from "./submit-button"

const LENGTH = 6 // Better Auth's default `otpLength`

/** Enter the code emailed to `email`; the last digit submits on its own. */
export function OtpCodeForm({ email }: { email: string }) {
  const { pending, error, run } = useAuthAction()
  const afterSignIn = useAfterSignIn()
  const [otp, setOtp] = useState("")

  async function verify(code: string) {
    const ok = await run(() => authClient.signIn.emailOtp({ email, otp: code }))
    if (ok) afterSignIn()
    else setOtp("") // a wrong code is retyped from the first slot
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void verify(otp)
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <InputOTP
          aria-label="Sign-in code"
          maxLength={LENGTH}
          value={otp}
          onChange={setOtp}
          onComplete={verify}
          autoComplete="one-time-code"
          inputMode="numeric"
          containerClassName="w-full gap-2"
          autoFocus
        >
          {/* One group per digit, so each is its own box; together they span the card. Square,
              on the page's darker background, with a larger digit. */}
          {Array.from({ length: LENGTH }, (_, i) => (
            <InputOTPGroup key={i} className="flex-1">
              <InputOTPSlot
                index={i}
                className="aspect-square h-auto flex-1 bg-background text-lg font-medium dark:bg-background"
              />
            </InputOTPGroup>
          ))}
        </InputOTP>

        <FormError message={error} />

        <SubmitButton pending={pending} disabled={otp.length < LENGTH}>
          Continue
        </SubmitButton>
      </FieldGroup>
    </form>
  )
}

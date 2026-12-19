import { email } from "./email"

type OtpType =
  "sign-in" | "email-verification" | "forget-password" | "change-email"

const PURPOSE: Record<OtpType, string> = {
  "sign-in": "sign in",
  "email-verification": "verify your email",
  "forget-password": "reset your password",
  "change-email": "change your email",
}

export const otpEmail = (otp: string, type: OtpType, appName: string) =>
  email({
    appName,
    subject: `Your ${appName} code: ${otp}`,
    lines: [`Use this code to ${PURPOSE[type]}. It expires in 5 minutes.`],
    code: otp,
  })

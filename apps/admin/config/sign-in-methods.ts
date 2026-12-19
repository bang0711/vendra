import { KeyRound, Link2, LockKeyhole, type LucideIcon } from "lucide-react"

export type EmailMethod = "password" | "emailCode" | "magicLink"

export type EmailMethodOption = {
  key: EmailMethod
  title: string
  description: string
  icon: LucideIcon
}

export const EMAIL_METHODS: EmailMethodOption[] = [
  {
    key: "password",
    title: "Password",
    description:
      "Email and password. Needs no email or provider set up, so it's how a new install gets its first account.",
    icon: LockKeyhole,
  },
  {
    key: "emailCode",
    title: "Email code",
    description:
      "A 6-digit code is emailed. Works when the email is read on another device.",
    icon: KeyRound,
  },
  {
    key: "magicLink",
    title: "Magic link",
    description: "A sign-in link is emailed. Opens best on the same device.",
    icon: Link2,
  },
]

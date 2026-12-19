import type { EmailMode } from "@/lib/install-types"

/** The test inbox's page, on the server only. Dev: 8026, so it doesn't clash with the dev stack's. */
export const MAILPIT_PORT = process.env.NODE_ENV === "production" ? 8025 : 8026

/** The Email step's choices. */
export const EMAIL_MODES: {
  value: EmailMode
  title: string
  description: string
}[] = [
  {
    value: "smtp",
    title: "Send email",
    description: "Through your SMTP provider, e.g. Resend, Postmark or SES.",
  },
  {
    value: "mailpit",
    title: "Test inbox",
    description: `Nothing is sent: every email lands in an inbox at http://localhost:${MAILPIT_PORT} on this server. For trying Vendra out.`,
  },
  {
    value: "off",
    title: "Off",
    description:
      "Password sign-in still works; emails go to the backend log. You can add email later in .env.",
  },
]

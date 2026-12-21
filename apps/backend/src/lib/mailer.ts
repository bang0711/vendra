import { EmailSettingsService } from "../api/v1/email-settings/email-settings.service"
import type { Email } from "./emails/email"

// Any SMTP provider (Resend, SES, Postmark...): set on Admin > Email, or by the installer in .env.
// shortcut: Gmail caps sending at ~500 mails/day, switch provider before real traffic.

/** Sends over SMTP; with no server set up (development) it prints the mail instead. */
export async function sendMail(to: string, email: Email) {
  const smtp = await EmailSettingsService.transport()
  if (!smtp) {
    console.info(`[mail] to ${to}: ${email.subject}\n${email.text}`)
    return
  }
  await smtp.transport.sendMail({ from: smtp.from, to, ...email })
}

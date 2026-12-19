import nodemailer from "nodemailer"

import type { Email } from "./emails/email"

// Any SMTP provider: switching (Gmail -> Resend, SES, Postmark...) is an .env change only.
// shortcut: Gmail caps sending at ~500 mails/day, switch provider before real traffic.
const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM } =
  process.env

const port = Number(SMTP_PORT || 587)
const from = MAIL_FROM || (SMTP_USER && `"Vendra" <${SMTP_USER}>`)

if (SMTP_HOST && (!Number.isInteger(port) || !from)) {
  throw new Error(
    "SMTP_PORT must be a number, and MAIL_FROM or SMTP_USER must be set"
  )
}
// Password sign-in works without email, so a fresh install may skip it; sign-in codes and links
// then only reach the log (`docker compose logs backend`), readable by whoever runs the server.
if (!SMTP_HOST && process.env.NODE_ENV === "production") {
  console.warn(
    "[mail] SMTP_HOST is not set: emails are printed in this log, not sent"
  )
}

const transport = SMTP_HOST
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      // 465 speaks TLS from the start; 587 and 25 upgrade with STARTTLS.
      secure: SMTP_SECURE ? SMTP_SECURE === "true" : port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    })
  : null

/** Sends over SMTP; without SMTP_HOST (development) it prints the mail instead. */
export async function sendMail(to: string, email: Email) {
  if (!transport) {
    console.info(`[mail] to ${to}: ${email.subject}\n${email.text}`)
    return
  }
  await transport.sendMail({ from, to, ...email })
}

import { email } from "./email"

/** Sent from Admin > Email to check that the SMTP server delivers. */
export const testEmail = (appName: string) =>
  email({
    appName,
    subject: `Test email from ${appName}`,
    lines: [
      "Your email settings work: sign-in codes and links will reach people's inboxes.",
    ],
  })

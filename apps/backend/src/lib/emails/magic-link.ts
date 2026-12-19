import { email } from "./email"

export const magicLinkEmail = (url: string, appName: string) =>
  email({
    appName,
    subject: `Your ${appName} sign-in link`,
    lines: [
      `Click the button below to sign in to ${appName}. The link expires in 5 minutes.`,
    ],
    action: { label: `Sign in to ${appName}`, url },
  })

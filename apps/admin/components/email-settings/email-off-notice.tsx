import { MailWarning } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

/** No SMTP server anywhere: sign-in emails only reach the backend's log. */
export function EmailOffNotice() {
  return (
    <Alert variant="warning">
      <MailWarning aria-hidden="true" />

      <AlertTitle>Email is off</AlertTitle>

      <AlertDescription>
        Sign-in codes and links are printed in the backend&apos;s log instead of
        being sent. Password sign-in still works.
      </AlertDescription>
    </Alert>
  )
}

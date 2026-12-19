import { LockKeyhole } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

/** Shown instead of a settings page that only the admin's owner may change. */
export function OwnerOnlyNotice() {
  return (
    <Alert>
      <LockKeyhole aria-hidden="true" />

      <AlertTitle>Only the owner can change these settings</AlertTitle>

      <AlertDescription>
        Ask the person who set up this admin to make the change.
      </AlertDescription>
    </Alert>
  )
}

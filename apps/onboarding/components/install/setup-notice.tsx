import { CircleAlert } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

/** Shown instead of the wizard when VENDRA_DIR is missing. */
export function SetupNotice() {
  return (
    <Alert variant="destructive" role="alert" className="max-w-2xl">
      <CircleAlert aria-hidden="true" />

      <AlertTitle>No install folder</AlertTitle>

      <AlertDescription>
        VENDRA_DIR must be an absolute path (see apps/onboarding/README.md).
      </AlertDescription>
    </Alert>
  )
}

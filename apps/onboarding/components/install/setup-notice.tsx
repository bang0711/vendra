import { CircleAlert, CircleCheck } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

/** Shown instead of the wizard: already installed, or VENDRA_DIR missing. */
export function SetupNotice({ kind }: { kind: "installed" | "no-dir" }) {
  if (kind === "installed")
    return (
      <Alert variant="success" className="max-w-2xl">
        <CircleCheck aria-hidden="true" />

        <AlertTitle>Vendra is already installed here</AlertTitle>

        <AlertDescription>
          To change the setup, edit .env in the install folder and run docker
          compose up -d there.
        </AlertDescription>
      </Alert>
    )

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

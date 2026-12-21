import { CircleAlert } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

/** A failed install task: what went wrong (the command's last lines), Back to fix an answer,
 * and Retry. */
export function InstallError({
  title = "The install stopped",
  message,
  onRetry,
  onBack,
}: {
  title?: string
  message: string
  onRetry: () => void
  onBack: () => void
}) {
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert aria-hidden="true" />

      <AlertTitle>{title}</AlertTitle>

      <AlertDescription>
        <pre className="font-mono text-xs whitespace-pre-wrap">{message}</pre>
      </AlertDescription>

      <AlertAction>
        <Button variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>

        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </AlertAction>
    </Alert>
  )
}

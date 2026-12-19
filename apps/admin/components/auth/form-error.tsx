import { CircleAlert } from "lucide-react"

import { Alert, AlertDescription } from "@workspace/ui/components/reui/alert"

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert aria-hidden="true" />

      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

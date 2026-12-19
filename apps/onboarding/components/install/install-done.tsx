import { CircleCheck, ExternalLink } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"

/** The end: Vendra runs, the installer has stopped. */
export function InstallDone({ adminUrl }: { adminUrl: string }) {
  return (
    <div className="flex flex-col gap-4">
      <Alert variant="success">
        <CircleCheck aria-hidden="true" />

        <AlertTitle>Vendra is running</AlertTitle>

        <AlertDescription>
          Sign in to the admin with the owner account. This installer has
          stopped; you can close this tab and the port it used.
        </AlertDescription>
      </Alert>

      <Button
        nativeButton={false}
        render={<a href={`${adminUrl.replace(/\/$/, "")}/sign-in`} />}
        className="self-end"
      >
        Open the admin
        <ExternalLink aria-hidden="true" />
      </Button>
    </div>
  )
}

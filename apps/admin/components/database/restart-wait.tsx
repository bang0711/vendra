import { Spinner } from "@workspace/ui/components/spinner"

/** Shown while the backend restarts on the new database. */
export function RestartWait({ target }: { target: string }) {
  return (
    <div
      className="flex items-center gap-2 text-sm text-muted-foreground"
      role="status"
    >
      <Spinner aria-hidden="true" />

      {`Restarting on ${target}. This page reloads when it's back.`}
    </div>
  )
}

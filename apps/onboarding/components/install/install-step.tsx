"use client"

import { Button } from "@workspace/ui/components/button"
import { ItemGroup } from "@workspace/ui/components/item"
import {
  providerById,
  type StorageDraft,
} from "@workspace/ui/lib/storage-providers"

import { TASKS } from "@/config/install-tasks"
import { useInstall } from "@/hooks/use-install"
import type { Addresses, Database, Owner, Smtp } from "@/lib/install-types"

import { InstallDone } from "./install-done"
import { InstallError } from "./install-error"
import { ReviewList } from "./review-list"
import { TaskRow } from "./task-row"

const EMAIL = {
  off: () => "Off (printed in the backend log)",
  mailpit: (smtp: Smtp) =>
    `Test inbox, at http://localhost:${smtp.inboxPort} on the server`,
  smtp: (smtp: Smtp) => `${smtp.host}:${smtp.port}`,
}

/** Review, then Install: runs the tasks and shows their progress. After a failure, Back
 * unlocks the earlier steps, so a wrong answer can be fixed before Retry. */
export function InstallStep({
  addresses,
  database,
  storage,
  smtp,
  owner,
  onBack,
  onStarted,
  onFailed,
}: {
  addresses: Addresses
  database: Database
  storage: StorageDraft
  smtp: Smtp
  owner: Owner
  onBack: () => void
  onStarted: () => void
  onFailed: () => void
}) {
  const install = useInstall({ addresses, database, storage, smtp, owner })

  if (install.done) return <InstallDone adminUrl={addresses.adminUrl} />

  function start() {
    onStarted()
    void install.run().then((finished) => finished || onFailed())
  }

  // The first task not done yet: the one running, or the one that failed.
  const current = TASKS.findIndex((task) => install.states[task.id] !== "done")

  if (install.started)
    return (
      <div className="flex flex-col gap-4">
        {current >= 0 && (
          <p className="text-sm text-muted-foreground">
            {`Step ${current + 1} of ${TASKS.length}: ${TASKS[current]!.title}`}
          </p>
        )}

        <ItemGroup role="list" aria-live="polite">
          {TASKS.map((task) => (
            <TaskRow key={task.id} {...task} state={install.states[task.id]} />
          ))}
        </ItemGroup>

        {install.error && (
          <InstallError
            message={install.error}
            onRetry={start}
            onBack={onBack}
          />
        )}
      </div>
    )

  return (
    <div className="flex flex-col gap-6">
      <ReviewList
        rows={[
          { label: "Admin", value: addresses.adminUrl },
          {
            label: "Storefront",
            value: addresses.storefront ? addresses.storefrontUrl : "Off",
          },
          {
            label: "Database",
            value: database.external
              ? // Only the host: the URL holds the password.
                `External, at ${hostOf(database.url)}`
              : "Vendra's own PostgreSQL, on this server",
          },
          {
            label: "Uploaded files",
            value: providerById(storage.preset).name,
          },
          { label: "Email", value: EMAIL[smtp.mode](smtp) },
          { label: "Owner account", value: owner.email },
        ]}
      />

      <div className="flex justify-between gap-2">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>

        <Button onClick={start}>Install</Button>
      </div>
    </div>
  )
}

function hostOf(url: string) {
  try {
    return new URL(url).host
  } catch {
    return "?"
  }
}

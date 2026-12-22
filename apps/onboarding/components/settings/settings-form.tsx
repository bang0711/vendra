"use client"

import { useState, type FormEvent } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  FieldDescription,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import type { StorageDraft } from "@workspace/ui/lib/storage-providers"

import { applySettings } from "@/app/settings-actions"
import { AddressesFields } from "@/components/install/addresses-fields"
import { DatabaseFields } from "@/components/install/database-fields"
import { InstallDone } from "@/components/install/install-done"
import { InstallError } from "@/components/install/install-error"
import { OwnerFields } from "@/components/install/owner-fields"
import { StorageFields } from "@/components/install/storage-fields"
import type { Addresses, Database, DataMode, Owner } from "@/lib/install-types"

import { AddressChangeNotice } from "./address-change-notice"
import { DataModeField } from "./data-mode-field"

type Status =
  | { kind: "editing" }
  | { kind: "applying" }
  | { kind: "done" }
  | { kind: "failed"; error: string }

/** Change settings: an installed Vendra's addresses, database and storage, then a restart. */
export function SettingsForm({
  current,
}: {
  current: {
    addresses: Addresses
    database: Database
    storage: StorageDraft
    storageSecret: boolean
  }
}) {
  const [addresses, setAddresses] = useState(current.addresses)
  const [database, setDatabase] = useState(current.database)
  const [storage, setStorage] = useState(current.storage)
  const [data, setData] = useState<DataMode>("copy")
  const [owner, setOwner] = useState<Owner>({ email: "", password: "" })
  const [status, setStatus] = useState<Status>({ kind: "editing" })

  const moving =
    database.external !== current.database.external ||
    (database.external && database.url.trim() !== current.database.url)
  const changed =
    moving ||
    JSON.stringify(storage) !== JSON.stringify(current.storage) ||
    JSON.stringify(addresses) !== JSON.stringify(current.addresses)
  const newAdminUrl = addresses.adminUrl.trim() !== current.addresses.adminUrl

  async function apply() {
    setStatus({ kind: "applying" })
    const result = await applySettings({
      addresses,
      database,
      storage,
      data,
      owner,
    }).catch(() => ({
      ok: false as const,
      error: "Lost the connection to the installer.",
    }))
    setStatus(
      result.ok ? { kind: "done" } : { kind: "failed", error: result.error }
    )
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void apply()
  }

  if (status.kind === "done")
    return (
      <div className="w-full max-w-2xl">
        <InstallDone adminUrl={addresses.adminUrl} />
      </div>
    )

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Change Vendra&apos;s setup</CardTitle>

        <CardDescription>
          Vendra is installed on this server. Change where it&apos;s reached,
          which database it uses or where files go; applying restarts it.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {status.kind === "failed" ? (
          <InstallError
            title="Couldn't apply the changes"
            message={status.error}
            onBack={() => setStatus({ kind: "editing" })}
            onRetry={apply}
          />
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-8">
            <fieldset
              disabled={status.kind === "applying"}
              className="flex flex-col gap-8"
            >
              <FieldSet>
                <FieldLegend>Addresses</FieldLegend>

                <AddressesFields value={addresses} onChange={setAddresses} />

                {newAdminUrl && <AddressChangeNotice />}
              </FieldSet>

              <FieldSeparator />

              <FieldSet>
                <FieldLegend>Database</FieldLegend>

                <DatabaseFields value={database} onChange={setDatabase} />
              </FieldSet>

              {moving && (
                <FieldSet>
                  <FieldLegend>The shop&apos;s data</FieldLegend>

                  <DataModeField value={data} onValueChange={setData} />
                </FieldSet>
              )}

              {moving && data === "empty" && (
                <FieldSet>
                  <FieldLegend>New owner account</FieldLegend>

                  <OwnerFields value={owner} onChange={setOwner} />
                </FieldSet>
              )}

              <FieldSeparator />

              <FieldSet>
                <FieldLegend>Storage</FieldLegend>

                <StorageFields
                  value={storage}
                  onChange={setStorage}
                  saved={current.storageSecret ? current.storage : undefined}
                />

                {storage.preset !== current.storage.preset && (
                  <FieldDescription>
                    Files saved so far aren&apos;t moved. Those in this
                    server&apos;s folder still show; others show again when you
                    switch back.
                  </FieldDescription>
                )}
              </FieldSet>

              <FieldDescription>
                Storage saved in Admin &gt; Storage wins over this one. Email is
                set in Admin &gt; Email.
              </FieldDescription>
            </fieldset>

            <div className="flex items-center justify-end gap-3">
              {status.kind === "applying" && (
                <p className="text-sm text-muted-foreground" role="status">
                  Restarting Vendra. Copying data can take a few minutes; keep
                  this page open.
                </p>
              )}

              <Button
                type="submit"
                disabled={!changed || status.kind === "applying"}
              >
                {status.kind === "applying" && <Spinner aria-hidden="true" />}
                Apply changes
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

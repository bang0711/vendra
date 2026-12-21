import type { Metadata } from "next"

import { CurrentDatabaseCard } from "@/components/database/current-database-card"
import { MoveDatabaseCard } from "@/components/database/move-database-card"
import { LoadError } from "@/components/load-error"
import { OwnerOnlyNotice } from "@/components/owner-only-notice"
import { PageHeader } from "@/components/page-header"
import { api } from "@/lib/api"

export const metadata: Metadata = { title: "Database" }

export default async function Page() {
  const [{ data, error }, copy] = await Promise.all([
    api.database.get(),
    api.database.copyJob(),
  ])
  return (
    <>
      <PageHeader
        title="Database"
        description="Where the shop's data lives, and moving it to another database."
      />

      {/* A failed copy-status load would read as "no copy running", so it fails the page too. */}
      {data && copy.data ? (
        <div className="flex flex-col gap-6">
          <CurrentDatabaseCard database={data} />

          <MoveDatabaseCard
            from={`${data.host} / ${data.name}`}
            initialJob={copy.data.job}
            canSwitch={data.canSwitch}
          />
        </div>
      ) : error?.status === 403 ? (
        <OwnerOnlyNotice />
      ) : (
        <LoadError message="Couldn't load the database details." />
      )}
    </>
  )
}

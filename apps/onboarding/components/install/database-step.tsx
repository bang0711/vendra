import { Database as DatabaseIcon } from "lucide-react"
import type { FormEvent } from "react"

import { FieldGroup } from "@workspace/ui/components/field"

import type { Database } from "@/lib/install-types"

import { ConnectionTest } from "./connection-test"
import { StepActions } from "./step-actions"
import { TextField } from "./text-field"
import { ToggleItem } from "./toggle-item"

export function DatabaseStep({
  value,
  onChange,
  onBack,
  onNext,
}: {
  value: Database
  onChange: (value: Database) => void
  onBack: () => void
  onNext: () => void
}) {
  function submit(event: FormEvent) {
    event.preventDefault()
    onNext()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <FieldGroup>
        <ToggleItem
          id="external-db"
          icon={<DatabaseIcon />}
          title="External database"
          description="Use your own PostgreSQL, e.g. a managed one. Off: Vendra runs its own on this server."
          checked={value.external}
          onCheckedChange={(external) => onChange({ ...value, external })}
        />

        {value.external && (
          <>
            <TextField
              id="database-url"
              label="Database URL"
              description="postgres://user:password@host:5432/vendra, plus ?sslmode=require if your provider asks for it. An empty database: Vendra creates its tables. On this server, use host.docker.internal as the host."
              placeholder="postgres://user:password@db.example.com:5432/vendra"
              autoComplete="off"
              spellCheck={false}
              required
              value={value.url}
              onChange={(url) => onChange({ ...value, url })}
            />

            <ConnectionTest key={value.url} url={value.url} />
          </>
        )}
      </FieldGroup>

      <StepActions onBack={onBack} />
    </form>
  )
}

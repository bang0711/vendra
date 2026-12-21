import { ArrowRight, Database, DatabaseZap } from "lucide-react"

import { DatabaseTile } from "./database-tile"

/** Where the copy goes: the current database, an arrow, the new one. Stacked on small screens. */
export function CopyRoute({ from, to }: { from: string; to: string }) {
  return (
    <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <DatabaseTile
        address={from}
        icon={Database}
        badge={{ label: "Current", variant: "secondary" }}
      />

      <span className="flex size-8 items-center justify-center justify-self-center rounded-full border bg-background text-muted-foreground">
        <ArrowRight
          aria-hidden="true"
          className="size-4 rotate-90 sm:rotate-0"
        />
      </span>

      <DatabaseTile
        address={to}
        icon={DatabaseZap}
        badge={{ label: "New", variant: "primary-light" }}
      />
    </div>
  )
}

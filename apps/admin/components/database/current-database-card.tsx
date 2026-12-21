import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@workspace/ui/components/item"
import { Badge } from "@workspace/ui/components/reui/badge"

import type { CurrentDatabase } from "@/lib/database"
import { formatBytes } from "@/lib/format-bytes"

/** The database Vendra runs on now, as a row of facts. */
export function CurrentDatabaseCard({
  database,
}: {
  database: CurrentDatabase
}) {
  const facts = [
    { label: "Server", value: database.host },
    { label: "Database", value: database.name },
    { label: "PostgreSQL", value: database.version },
    { label: "Size", value: formatBytes(database.sizeBytes) },
    { label: "Tables", value: String(database.tables) },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Current database</CardTitle>

        <CardDescription>
          Every account, setting and shop record lives here.
        </CardDescription>

        <CardAction>
          <Badge variant="success-light">In use</Badge>
        </CardAction>
      </CardHeader>

      <CardContent>
        <ItemGroup className="grid sm:grid-cols-2 lg:grid-cols-5">
          {facts.map(({ label, value }) => (
            <Item key={label} variant="outline" size="sm" role="listitem">
              <ItemContent className="min-w-0">
                <ItemDescription>{label}</ItemDescription>

                <ItemTitle className="w-full truncate">{value}</ItemTitle>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

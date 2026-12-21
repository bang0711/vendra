import { CircleCheck, TriangleAlert } from "lucide-react"

import { Alert, AlertDescription } from "@workspace/ui/components/reui/alert"

import type { CheckedDatabase } from "@/lib/database"

/** The Check button's answer: ready for a copy, or a shop is there already. */
export function DatabaseCheckResult({ result }: { result: CheckedDatabase }) {
  if (result.state === "shop")
    return (
      <Alert variant="warning" role="status">
        <TriangleAlert aria-hidden="true" />

        <AlertDescription>
          {`PostgreSQL ${result.version}. It already holds a Vendra shop, so it can't take a copy. Use an empty database.`}
        </AlertDescription>
      </Alert>
    )

  return (
    <Alert variant="success" role="status">
      <CircleCheck aria-hidden="true" />

      <AlertDescription>
        {`PostgreSQL ${result.version}. Ready for a copy; tables that aren't Vendra's stay as they are.`}
      </AlertDescription>
    </Alert>
  )
}

import { Plus, ShieldCheck } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"

/** Shown while the allowlist is empty: nobody can get an account by signing in. */
export function AllowlistEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldCheck aria-hidden="true" />
        </EmptyMedia>

        <EmptyTitle>Nobody else can get an account</EmptyTitle>

        <EmptyDescription>
          Add someone&apos;s email, or your team&apos;s domain. They get an
          account the first time they sign in.
        </EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus aria-hidden="true" />
          Add an email or domain
        </Button>
      </EmptyContent>
    </Empty>
  )
}

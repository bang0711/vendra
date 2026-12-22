import { ShieldCheck } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"

/** Shown while the allowlist is empty: nobody can get an account by signing in. Its action is
 * the field right above it. */
export function AllowlistEmpty() {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldCheck aria-hidden="true" />
        </EmptyMedia>

        <EmptyTitle>Nobody else can sign up</EmptyTitle>

        <EmptyDescription>
          Add someone&apos;s email, or your team&apos;s domain, above. They get
          an account the first time they sign in.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

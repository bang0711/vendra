import type { ReactNode } from "react"

import { ItemGroup } from "@workspace/ui/components/item"

/** A labelled list of sign-in method rows inside the methods card. */
export function MethodSection({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-3" aria-label={label}>
      <h3 className="text-xs font-medium text-muted-foreground">{label}</h3>

      <ItemGroup>{children}</ItemGroup>
    </section>
  )
}

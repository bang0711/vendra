import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

/**
 * The title and one-line description at the top of a dashboard page. `action` sits on the right,
 * centered on them; `back` links to the parent page, above the title.
 */
export function PageHeader({
  title,
  description,
  action,
  back,
}: {
  title: string
  description: string
  action?: ReactNode
  back?: { href: string; label: string }
}) {
  return (
    <header className="flex flex-col gap-2">
      {back && (
        <Link
          href={back.href}
          className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />

          {back.label}
        </Link>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>

          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        {action}
      </div>
    </header>
  )
}

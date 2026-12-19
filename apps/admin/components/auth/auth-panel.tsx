import type { ReactNode } from "react"

/** The content column of every auth page: a heading, a short description, then the body. */
export function AuthPanel({
  title,
  description,
  children,
}: {
  title: string
  description: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>

        <p className="text-sm text-muted-foreground">{description}</p>
      </header>

      {children}
    </div>
  )
}

/** The title and one-line description at the top of a dashboard page. */
export function PageHeader({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>

      <p className="text-sm text-muted-foreground">{description}</p>
    </header>
  )
}

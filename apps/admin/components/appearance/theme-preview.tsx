import { cn } from "@workspace/ui/lib/utils"

// Fixed colors on purpose: each picture shows its own theme, whatever theme the page is in.
const PALETTES = {
  light: {
    page: "bg-white",
    sidebar: "bg-zinc-100",
    ink: "bg-zinc-800",
    line: "bg-zinc-200",
    panel: "bg-zinc-100",
  },
  dark: {
    page: "bg-zinc-950",
    sidebar: "bg-zinc-900",
    ink: "bg-zinc-200",
    line: "bg-zinc-800",
    panel: "bg-zinc-900",
  },
}

/** A small drawing of the admin in a theme: sidebar, title, a few lines and a panel. */
function Drawing({ mode }: { mode: keyof typeof PALETTES }) {
  const c = PALETTES[mode]
  return (
    <div className={cn("flex size-full gap-2 p-2", c.page)}>
      <div
        className={cn(
          "flex w-1/4 flex-col gap-1.5 rounded-sm p-1.5",
          c.sidebar
        )}
      >
        <div className={cn("h-1.5 w-3/4 rounded-full", c.ink)} />

        <div className={cn("h-1 w-full rounded-full", c.line)} />

        <div className={cn("h-1 w-5/6 rounded-full", c.line)} />

        <div className={cn("h-1 w-2/3 rounded-full", c.line)} />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 py-1">
        <div className={cn("h-2 w-1/2 rounded-full", c.ink)} />

        <div className={cn("h-1 w-full rounded-full", c.line)} />

        <div className={cn("h-1 w-4/5 rounded-full", c.line)} />

        <div className={cn("mt-auto h-1/3 rounded-sm", c.panel)} />
      </div>
    </div>
  )
}

/** Light, dark, or both halves for "system". */
export function ThemePreview({
  theme,
}: {
  theme: "light" | "dark" | "system"
}) {
  if (theme !== "system") return <Drawing mode={theme} />
  return (
    <div className="relative size-full">
      <Drawing mode="light" />

      <div className="absolute inset-0 [clip-path:inset(0_0_0_50%)]">
        <Drawing mode="dark" />
      </div>
    </div>
  )
}

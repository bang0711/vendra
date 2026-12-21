import { cn } from "@workspace/ui/lib/utils"

import type { SidebarVariant } from "@/lib/sidebar-variant"

/** A small drawing of a sidebar layout, in the page's own theme. */
export function SidebarPreview({ variant }: { variant: SidebarVariant }) {
  const lines = (
    <>
      <div className="h-1.5 w-3/4 rounded-full bg-sidebar-foreground/60" />

      <div className="h-1 w-full rounded-full bg-sidebar-foreground/20" />

      <div className="h-1 w-5/6 rounded-full bg-sidebar-foreground/20" />

      <div className="h-1 w-2/3 rounded-full bg-sidebar-foreground/20" />
    </>
  )

  return (
    <div
      className={cn(
        "flex size-full",
        variant === "sidebar" ? "bg-background" : "bg-sidebar",
        variant === "floating" && "bg-background p-1.5"
      )}
    >
      <div
        className={cn(
          "flex w-1/4 flex-col gap-1.5 bg-sidebar p-1.5",
          variant === "sidebar" && "border-r",
          variant === "floating" && "rounded-sm border"
        )}
      >
        {lines}
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col gap-1.5 bg-background p-2",
          variant === "inset" && "my-1.5 mr-1.5 rounded-sm border"
        )}
      >
        <div className="h-2 w-1/2 rounded-full bg-foreground/60" />

        <div className="h-1 w-full rounded-full bg-muted" />

        <div className="h-1 w-4/5 rounded-full bg-muted" />

        <div className="mt-auto h-1/3 rounded-sm bg-muted" />
      </div>
    </div>
  )
}

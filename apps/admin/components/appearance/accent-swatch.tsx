import type { CSSProperties } from "react"

import { themeVars } from "@/lib/theme-palette"

// The default theme's own sidebar, highlight and primary (packages/ui globals.css).
const DEFAULT = {
  light: ["oklch(0.985 0 0)", "oklch(0.97 0 0)", "oklch(0.205 0 0)"],
  dark: ["oklch(0.205 0 0)", "oklch(0.269 0 0)", "oklch(0.922 0 0)"],
}

function stripes(color: string) {
  const { light, dark } = themeVars(color)
  const pick = (v: Record<string, string>) => [
    v["--sidebar"]!,
    v["--sidebar-accent"]!,
    v["--primary"]!,
  ]
  return { light: pick(light), dark: pick(dark) }
}

/** A theme in three stripes, sidebar, highlight and primary, in the current mode. */
export function AccentSwatch({ color }: { color: string | null }) {
  const { light, dark } = color ? stripes(color) : DEFAULT

  return (
    <span
      aria-hidden="true"
      className="flex h-6 w-10 shrink-0 overflow-hidden rounded-md border"
    >
      {light.map((tone, i) => (
        <span
          key={i}
          className="flex-1 bg-(--l) dark:bg-(--d)"
          style={{ "--l": tone, "--d": dark[i] } as CSSProperties}
        />
      ))}
    </span>
  )
}

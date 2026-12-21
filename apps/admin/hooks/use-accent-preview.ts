"use client"

import { useEffect } from "react"

import { ACCENT_PREVIEW } from "@/lib/appearance"
import { themeCss } from "@/lib/theme-palette"

/** Shows the theme of `accent` on the whole page while `on`, in place of the saved one (null: the default). */
export function useAccentPreview(accent: string | null, on: boolean) {
  useEffect(() => {
    if (!on) return
    const root = document.documentElement
    const style = document.createElement("style")
    if (accent) style.textContent = themeCss(accent, `[${ACCENT_PREVIEW}]`)
    document.head.append(style)
    root.setAttribute(ACCENT_PREVIEW, "")
    return () => {
      root.removeAttribute(ACCENT_PREVIEW)
      style.remove()
    }
  }, [accent, on])
}

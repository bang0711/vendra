/**
 * A whole theme from one "#rrggbb": backgrounds, cards, borders, sidebar, hover and primary, in
 * light and dark. Neutrals lean toward the color's hue. A grayish color (Zinc, Slate, Stone) makes
 * a neutral theme with a near-black primary; any other color becomes the primary.
 */

type Vars = Record<string, string>

const NEUTRAL_CHROMA = 0.06

// sRGB "#rrggbb" → OKLCH (lightness 0–1, chroma, hue in degrees).
export function hexToOklch(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.hypot(a, bb)
  const H = ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360
  return { l: L, c: C, h: H, luminance: 0.2126 * r + 0.7152 * g + 0.0722 * b }
}

const ok = (l: number, c: number, h: number) =>
  `oklch(${l} ${+c.toFixed(4)} ${+h.toFixed(1)})`

export function themeVars(hex: string): { light: Vars; dark: Vars } {
  const { c, h, luminance } = hexToOklch(hex)
  const neutral = c < NEUTRAL_CHROMA
  // How far the grays lean toward the hue, and how strongly hover and active states take it.
  const t = neutral ? c * 0.3 : Math.min(c * 0.08, 0.02)
  const tint = neutral ? t : Math.min(c * 0.3, 0.06)
  // Text on the color: white or near-black, whichever contrasts more (WCAG).
  const onColor =
    1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.0585
      ? ok(0.985, 0, 0)
      : ok(0.205, 0, 0)

  const light: Vars = {
    "--foreground": ok(0.145, t, h),
    "--card-foreground": ok(0.145, t, h),
    "--popover-foreground": ok(0.145, t, h),
    "--primary": neutral ? ok(0.21, t * 2, h) : hex,
    "--primary-foreground": neutral ? ok(0.985, 0, 0) : onColor,
    "--secondary": ok(0.967, t, h),
    "--secondary-foreground": ok(0.21, t, h),
    "--muted": ok(0.967, t, h),
    "--muted-foreground": ok(0.552, t * 2, h),
    "--accent": ok(0.95, tint, h),
    "--accent-foreground": ok(neutral ? 0.21 : 0.42, neutral ? t : tint * 2, h),
    "--border": ok(0.92, t, h),
    "--input": ok(0.92, t, h),
    "--ring": neutral ? ok(0.705, t, h) : hex,
    "--sidebar": ok(0.98, t * 1.5, h),
    "--sidebar-foreground": ok(0.145, t, h),
    "--sidebar-accent": ok(0.95, tint, h),
    "--sidebar-accent-foreground": ok(
      neutral ? 0.21 : 0.42,
      neutral ? t : tint * 2,
      h
    ),
    "--sidebar-border": ok(0.92, t, h),
  }

  const dark: Vars = {
    "--background": ok(0.145, t, h),
    "--foreground": ok(0.985, t * 0.3, h),
    "--card": ok(0.205, t, h),
    "--card-foreground": ok(0.985, t * 0.3, h),
    "--popover": ok(0.205, t, h),
    "--popover-foreground": ok(0.985, t * 0.3, h),
    "--primary": neutral ? ok(0.92, t, h) : hex,
    "--primary-foreground": neutral ? ok(0.205, t, h) : onColor,
    "--secondary": ok(0.269, t, h),
    "--secondary-foreground": ok(0.985, t * 0.3, h),
    "--muted": ok(0.269, t, h),
    "--muted-foreground": ok(0.708, t * 2, h),
    "--accent": ok(0.3, tint, h),
    "--accent-foreground": ok(0.95, neutral ? t : tint, h),
    // Light borders would show through in dark: the theme's own see-through ones.
    "--border": "oklch(1 0 0 / 10%)",
    "--input": "oklch(1 0 0 / 15%)",
    "--ring": neutral ? ok(0.556, t, h) : hex,
    "--sidebar": ok(0.19, t * 1.5, h),
    "--sidebar-foreground": ok(0.985, t * 0.3, h),
    "--sidebar-accent": ok(0.3, tint, h),
    "--sidebar-accent-foreground": ok(0.95, neutral ? t : tint, h),
    "--sidebar-border": "oklch(1 0 0 / 10%)",
  }

  for (const vars of [light, dark]) {
    vars["--sidebar-primary"] = vars["--primary"]!
    vars["--sidebar-primary-foreground"] = vars["--primary-foreground"]!
    vars["--sidebar-ring"] = vars["--ring"]!
  }
  return { light, dark }
}

const block = (vars: Vars) =>
  Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(";")

/** The stylesheet for `hex`, on <html> when it matches `scope` (e.g. ":not([data-x])"). */
export function themeCss(hex: string, scope = "") {
  const { light, dark } = themeVars(hex)
  // `html:root` and `html.dark` outrank the theme's own `:root` and `.dark`.
  return `html:root${scope}{${block(light)}}html.dark${scope}{${block(dark)}}`
}

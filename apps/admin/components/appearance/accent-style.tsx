import { ACCENT_HEX, ACCENT_PREVIEW } from "@/lib/appearance"
import { getAppearance } from "@/lib/get-appearance"
import { themeCss } from "@/lib/theme-palette"

/** The owner's theme, built from their color, in place of the default one on every page. */
export async function AccentStyle() {
  const { accent } = await getAppearance()
  // Checked again here: the value goes into a stylesheet.
  if (!accent || !ACCENT_HEX.test(accent)) return null
  // Off while Admin > Appearance previews another theme.
  return <style>{themeCss(accent, `:not([${ACCENT_PREVIEW}])`)}</style>
}

import type { Api } from "@workspace/api"

/** The admin's theme color ("accent") and logo path, as the backend returns them. */
export type Appearance = NonNullable<
  Awaited<ReturnType<Api["appearance"]["get"]>>["data"]
>

export const NO_APPEARANCE: Appearance = { accent: null, logo: null }

export const ACCENT_HEX = /^#[0-9a-f]{6}$/i

/** Set on <html> while Admin > Appearance previews an unsaved theme: the saved one steps aside. */
export const ACCENT_PREVIEW = "data-accent-preview"

/** The logo's URL for an image: the API's own port in development, this origin in production. */
export const logoSrc = (path: string) =>
  `${process.env.NEXT_PUBLIC_API_URL ?? ""}${path}`

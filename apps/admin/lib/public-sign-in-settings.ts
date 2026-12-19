import "server-only"

import { cache } from "react"

import { api } from "./api"
import type { PublicSignInSettings } from "./sign-in-settings"

// If the backend can't say, offer the email methods: their requests then show the real error.
const FALLBACK: PublicSignInSettings = {
  appName: "Vendra",
  password: true,
  emailCode: true,
  magicLink: true,
  social: [],
  hasOwner: true,
}

/** The sign-in page's settings, fetched once per request (layout and page share it). */
export const getPublicSignInSettings = cache(
  async () => (await api.signInSettings.public()).data ?? FALLBACK
)

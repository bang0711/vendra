import "server-only"

import { cache } from "react"

import { api } from "./api"
import { NO_APPEARANCE } from "./appearance"

/** The admin's accent and logo, fetched once per request; Vendra's own look if the API can't say. */
export const getAppearance = cache(
  async () => (await api.appearance.get()).data ?? NO_APPEARANCE
)

import "server-only"

import { cache } from "react"

import { api } from "./api"

/**
 * The signed-in user, or null. Asks the backend, which checks the session cookie for real;
 * cached per request so a layout and its page share one call.
 */
export const getUser = cache(async () => {
  const { data } = await api.user.me()
  return data ?? null
})

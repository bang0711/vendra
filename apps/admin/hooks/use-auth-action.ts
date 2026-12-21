"use client"

import { useState } from "react"

import { authErrorMessage } from "@/lib/auth-errors"

type AuthResult = { error: { code?: string; message?: string } | null }

/**
 * Runs a Better Auth client call with a pending flag and an error message, so every auth
 * form handles both the same way. Returns true when the call succeeded.
 */
export function useAuthAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<AuthResult>) {
    setPending(true)
    setError(null)
    try {
      const { error } = await action()
      if (error) {
        const fallback =
          error.message ||
          "The server refused this without saying why. Try again."
        setError(authErrorMessage(error.code, fallback) ?? fallback)
      }
      return !error
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
      return false
    } finally {
      setPending(false)
    }
  }

  return { pending, error, run }
}

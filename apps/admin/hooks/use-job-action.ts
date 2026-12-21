"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

type ApiResult<T> = { data: T | null; error: { value: unknown } | null }

/**
 * Runs an Admin > Jobs API call with a pending flag; then toasts what happened and reloads
 * the list, or toasts the server's reason. Returns true when the call succeeded.
 */
export function useJobAction() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function run<T>(
    request: () => Promise<ApiResult<T>>,
    success: (data: T) => string
  ) {
    setPending(true)
    try {
      const { data, error } = await request()
      if (!data) {
        toast.error(
          (error?.value as { message?: string } | undefined)?.message ??
            "The server refused this without saying why. Try again."
        )
        return false
      }
      toast.success(success(data))
      router.refresh()
      return true
    } catch {
      toast.error(
        "Can't reach the server. Check your connection and try again."
      )
      return false
    } finally {
      setPending(false)
    }
  }

  return { pending, run }
}

"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

// How often the page reloads its data while a job waits or runs.
const REFRESH_MS = 2000

/** Re-runs the page's server fetch every 2 seconds while `active`; renders nothing. */
export function AutoRefresh({ active }: { active: boolean }) {
  const router = useRouter()

  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => router.refresh(), REFRESH_MS)
    return () => clearInterval(timer)
  }, [active, router])

  return null
}

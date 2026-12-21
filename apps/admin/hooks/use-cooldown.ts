"use client"

import { useEffect, useState } from "react"

/**
 * Seconds left of a wait that starts now; `restart` starts it again. Ticks once a second while
 * it runs.
 */
export function useCooldown(seconds: number) {
  const [until, setUntil] = useState(() => Date.now() + seconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const left = Math.max(0, Math.ceil((until - now) / 1000))
  const running = left > 0

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [running])

  function restart() {
    const start = Date.now()
    setNow(start)
    setUntil(start + seconds * 1000)
  }

  return { left, restart }
}

"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { api } from "@/lib/api"

// How often, and how long, to ask whether the backend is back on the new database.
const POLL_MS = 2000
const GIVE_UP_MS = 2 * 60_000

const OFFLINE = "Can't reach the server. Check your connection and try again."

const message = (error: { value: unknown } | null, fallback: string) =>
  (error?.value as { message?: string } | undefined)?.message ?? fallback

/**
 * Switches Vendra to the database at `target` ("host / name") and waits for the backend to come
 * back on it, then reloads the page's data and calls `onDone`. `restarting` is on from the switch
 * until it's back.
 */
export function useSwitchDatabase(target: string, onDone: () => void) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [restarting, setRestarting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The latest onDone, without restarting the wait when the caller passes a new one.
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    if (!restarting) return
    const started = Date.now()
    const timer = setInterval(async () => {
      const { data } = await api.database.get().catch(() => ({ data: null }))
      if (data && `${data.host} / ${data.name}` === target) {
        clearInterval(timer)
        setRestarting(false)
        toast.success(`Vendra now runs on ${target}`)
        done.current()
        router.refresh()
        return
      }
      if (Date.now() - started > GIVE_UP_MS) {
        clearInterval(timer)
        setRestarting(false)
        setError(
          "Vendra hasn't come back on the new database after 2 minutes. On the server, run docker compose logs backend in Vendra's folder to see why."
        )
      }
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [restarting, target, router])

  async function run(password: string, url?: string) {
    setPending(true)
    setError(null)
    try {
      const { data, error } = await api.database.switch({ url, password })
      if (data) setRestarting(true)
      else setError(message(error, "Couldn't switch to that database."))
    } catch {
      setError(OFFLINE)
    } finally {
      setPending(false)
    }
  }

  return { pending, restarting, error, run }
}

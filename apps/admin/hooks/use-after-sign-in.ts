"use client"

import { useRouter } from "next/navigation"

/** Goes to the dashboard and re-renders server components with the new session cookie. */
export function useAfterSignIn() {
  const router = useRouter()
  return () => {
    router.replace("/")
    router.refresh()
  }
}

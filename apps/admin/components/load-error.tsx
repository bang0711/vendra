"use client"

import { CircleAlert } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@workspace/ui/components/reui/alert"

/** A data region that failed to load, with Retry (re-runs the page's server fetch). */
export function LoadError({ message }: { message: string }) {
  const router = useRouter()
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert aria-hidden="true" />

      <AlertDescription>{message}</AlertDescription>

      <AlertAction>
        <Button variant="outline" size="sm" onClick={() => router.refresh()}>
          Retry
        </Button>
      </AlertAction>
    </Alert>
  )
}

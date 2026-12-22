"use client"

import { useState } from "react"

import type { StorageDraft } from "@workspace/ui/lib/storage-providers"

import { createOwner, startServices, writeConfig } from "@/app/actions"
import { TASKS, type TaskId } from "@/config/install-tasks"
import type {
  ActionResult,
  Addresses,
  Database,
  Owner,
  Smtp,
} from "@/lib/install-types"

export type TaskState = "pending" | "running" | "done" | "failed"

/**
 * Runs the install tasks in order. A retry runs them all again, so answers changed after a
 * failure (a wrong database URL) are written and applied; each task is safe to repeat.
 * Resolves with whether the install finished.
 */
export function useInstall(input: {
  addresses: Addresses
  database: Database
  storage: StorageDraft
  smtp: Smtp
  owner: Owner
}) {
  const [states, setStates] = useState<Record<TaskId, TaskState>>({
    config: "pending",
    services: "pending",
    owner: "pending",
  })
  const [error, setError] = useState<string | null>(null)

  const actions: Record<TaskId, () => Promise<ActionResult>> = {
    config: () =>
      writeConfig({
        addresses: input.addresses,
        database: input.database,
        storage: input.storage,
        smtp: input.smtp,
      }),
    services: () => startServices(),
    owner: () => createOwner(input.owner),
  }

  async function run() {
    setError(null)
    const next: Record<TaskId, TaskState> = {
      config: "pending",
      services: "pending",
      owner: "pending",
    }
    setStates({ ...next })

    for (const { id } of TASKS) {
      next[id] = "running"
      setStates({ ...next })

      const result = await actions[id]().catch((): ActionResult => ({
        ok: false,
        error: "Lost the connection to the installer.",
      }))
      next[id] = result.ok ? "done" : "failed"
      setStates({ ...next })

      if (!result.ok) {
        setError(result.error)
        return false
      }
    }
    return true
  }

  const running = Object.values(states).includes("running")
  const done = Object.values(states).every((s) => s === "done")
  const started = Object.values(states).some((s) => s !== "pending")
  return { states, error, run, running, done, started }
}

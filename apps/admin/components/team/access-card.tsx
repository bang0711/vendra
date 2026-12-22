"use client"

import { useState } from "react"
import { toast } from "sonner"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

import { api } from "@/lib/api"

import { AllowlistEditor } from "./allowlist-editor"

/** Who may get an account; each add or remove is saved right away. */
export function AccessCard({ initial }: { initial: string[] }) {
  const [entries, setEntries] = useState(initial)
  const [saving, setSaving] = useState(false)

  async function save(next: string[]) {
    const before = entries
    const added = next.find((e) => !before.includes(e))
    const removed = before.find((e) => !next.includes(e))
    setEntries(next)
    setSaving(true)
    try {
      const { data, error } = await api.signInSettings.setAllowlist(next)
      if (error) throw error
      setEntries(data.allowlist)
      toast.success(
        added ? `${added} can now get an account` : `${removed} removed`
      )
    } catch {
      setEntries(before)
      toast.error("Couldn't save the allowlist. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Let people sign up</CardTitle>

        <CardDescription>
          Only emails and domains on the allowlist can get an account. People
          who already have one can always sign in.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <AllowlistEditor entries={entries} onChange={save} disabled={saving} />
      </CardContent>
    </Card>
  )
}

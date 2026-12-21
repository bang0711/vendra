"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Spinner } from "@workspace/ui/components/spinner"

import { FormError } from "@/components/auth/form-error"
import { useAccentPreview } from "@/hooks/use-accent-preview"
import { api } from "@/lib/api"
import type { Appearance } from "@/lib/appearance"

import { AccentPicker } from "./accent-picker"
import { LogoField } from "./logo-field"

/** The owner's theme and logo, for everyone. The theme shows on the page while picked. */
export function BrandCard({ initial }: { initial: Appearance }) {
  const router = useRouter()
  const [saved, setSaved] = useState(initial)
  const [accent, setAccent] = useState(initial.accent)
  const [pending, setPending] = useState(false)
  const [refreshing, startRefresh] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const dirty = accent !== saved.accent

  // Until the refreshed page brings the saved theme, the preview keeps showing it.
  useAccentPreview(accent, dirty || refreshing)

  function applied(next: Appearance, message: string) {
    setSaved(next)
    setAccent(next.accent)
    startRefresh(() => router.refresh()) // the sidebar and stylesheet pick it up
    toast.success(message)
  }

  async function saveAccent() {
    setPending(true)
    setError(null)
    try {
      const { data, error } = await api.appearance.setAccent(accent)
      if (error) {
        setError("Couldn't save the theme. Try again.")
        return
      }
      applied({ ...data, logo: saved.logo }, "Theme saved")
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Brand</CardTitle>

        <CardDescription>
          The theme and logo everyone sees in this admin, sign-in page included.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <AccentPicker value={accent} onChange={setAccent} />

        <LogoField
          logo={saved.logo}
          onSaved={(next, message) =>
            applied({ ...next, accent: saved.accent }, message)
          }
        />
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-4">
        <FormError message={error} />

        <div className="flex items-center justify-end gap-2">
          {dirty && (
            <p className="mr-auto text-sm text-muted-foreground">
              Previewing an unsaved theme
            </p>
          )}

          <Button
            type="button"
            variant="ghost"
            disabled={!dirty || pending}
            onClick={() => {
              setAccent(saved.accent)
              setError(null)
            }}
          >
            Discard
          </Button>

          <Button
            type="button"
            disabled={!dirty || pending}
            onClick={() => void saveAccent()}
          >
            {pending && <Spinner aria-hidden="true" />}
            Save theme
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

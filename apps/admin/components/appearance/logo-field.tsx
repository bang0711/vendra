"use client"

import { ImageUp, Trash2 } from "lucide-react"
import { useRef, useState, type ChangeEvent } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Logo } from "@workspace/ui/components/logo"
import { Spinner } from "@workspace/ui/components/spinner"

import { api } from "@/lib/api"
import type { Appearance } from "@/lib/appearance"

import { CustomLogo } from "./custom-logo"

const MAX_BYTES = 512 * 1024

/** The logo shown in the sidebar and on the sign-in page; uploads and removals save at once. */
export function LogoField({
  logo,
  onSaved,
}: {
  logo: string | null
  onSaved: (appearance: Appearance, message: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<"upload" | "remove" | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function run(
    kind: "upload" | "remove",
    request: () => Promise<{
      data: Appearance | null
      error: { value: unknown } | null
    }>,
    message: string
  ) {
    setPending(kind)
    setError(null)
    try {
      const { data, error } = await request()
      if (error || !data) {
        const value = error?.value as { message?: string } | undefined
        setError(value?.message ?? "Couldn't save the logo. Try again.")
        return
      }
      onSaved(data, message)
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(null)
    }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = "" // choosing the same file again still fires
    if (!file) return
    if (file.size > MAX_BYTES) {
      setError("That image is over 512 KB. Choose a smaller one.")
      return
    }
    void run("upload", () => api.appearance.setLogo(file), "Logo saved")
  }

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor="logo-file">Logo</FieldLabel>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-16 min-w-32 items-center justify-center rounded-lg border bg-muted px-4">
          {logo ? (
            <CustomLogo path={logo} className="h-8" />
          ) : (
            <Logo className="h-6" markClassName="text-brand" />
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            id="logo-file"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="sr-only"
            onChange={onFile}
          />

          <Button
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => inputRef.current?.click()}
          >
            {pending === "upload" ? (
              <Spinner aria-hidden="true" />
            ) : (
              <ImageUp aria-hidden="true" />
            )}

            {logo ? "Replace logo" : "Upload logo"}
          </Button>

          {logo && (
            <Button
              type="button"
              variant="ghost"
              disabled={pending !== null}
              onClick={() =>
                void run(
                  "remove",
                  () => api.appearance.removeLogo(),
                  "Logo removed: Vendra's shows again"
                )
              }
            >
              {pending === "remove" ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              Remove
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        <FieldDescription>
          PNG, JPEG, WebP or SVG, 512 KB at most. Shown in the sidebar and on
          the sign-in page, in place of Vendra&apos;s.
        </FieldDescription>
      )}
    </Field>
  )
}

"use client"

import { Plus, X } from "lucide-react"
import { useState, type KeyboardEvent } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/reui/badge"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

import { ALLOWLIST_ENTRY } from "@/lib/sign-in-settings"

/** Emails and @domains that may create an account while sign-ups are restricted. */
export function AllowlistEditor({
  entries,
  onChange,
}: {
  entries: string[]
  onChange: (entries: string[]) => void
}) {
  const [draft, setDraft] = useState("")
  const [error, setError] = useState<string | null>(null)

  function add() {
    const entry = draft.trim().toLowerCase()
    if (!ALLOWLIST_ENTRY.test(entry)) {
      setError("Enter an email (ann@acme.com) or a domain (@acme.com).")
      return
    }
    if (!entries.includes(entry)) onChange([...entries, entry])
    setDraft("")
    setError(null)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return
    event.preventDefault() // add the entry, don't submit the settings form
    add()
  }

  return (
    <div className="flex flex-col gap-4">
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="allowlist-entry">Allowlist</FieldLabel>

        <div className="flex gap-2">
          <Input
            id="allowlist-entry"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="ann@acme.com or @acme.com"
            aria-invalid={error ? true : undefined}
          />

          <Button type="button" variant="outline" onClick={add}>
            <Plus aria-hidden="true" />
            Add
          </Button>
        </div>

        {error ? (
          <FieldError>{error}</FieldError>
        ) : (
          <FieldDescription>
            A domain allows every address that ends with it.
          </FieldDescription>
        )}
      </Field>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          The allowlist is empty, so no one new can create an account.
        </p>
      ) : (
        <ul className="flex flex-col gap-1" aria-label="Allowlist">
          {entries.map((entry) => (
            <li key={entry} className="flex items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate">{entry}</span>

              <Badge variant="outline">
                {entry.startsWith("@") ? "Domain" : "Email"}
              </Badge>

              <TooltipAction label="Remove">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${entry}`}
                  onClick={() => onChange(entries.filter((e) => e !== entry))}
                >
                  <X aria-hidden="true" />
                </Button>
              </TooltipAction>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

"use client"

import { AtSign, Plus } from "lucide-react"
import { useRef, useState, type KeyboardEvent } from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { ItemGroup } from "@workspace/ui/components/item"

import { ALLOWLIST_ENTRY } from "@/lib/sign-in-settings"

import { AllowlistEmpty } from "./allowlist-empty"
import { AllowlistEntry } from "./allowlist-entry"

/** Emails and @domains that get an account the first time they sign in. */
export function AllowlistEditor({
  entries,
  onChange,
  disabled,
}: {
  entries: string[]
  onChange: (entries: string[]) => void
  /** While a change is saving. */
  disabled?: boolean
}) {
  const [draft, setDraft] = useState("")
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function add() {
    if (disabled) return
    const entry = draft.trim().toLowerCase()
    if (!ALLOWLIST_ENTRY.test(entry)) {
      setError("Enter an email (ann@acme.com) or a domain (@acme.com).")
      return
    }
    // Newest first, so the entry just added shows right under the field.
    if (!entries.includes(entry)) onChange([entry, ...entries])
    setDraft("")
    setError(null)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return
    event.preventDefault()
    add()
  }

  return (
    <div className="flex flex-col gap-4">
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="allowlist-entry">Add to the allowlist</FieldLabel>

        <InputGroup>
          <InputGroupInput
            ref={inputRef}
            id="allowlist-entry"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="ann@acme.com or @acme.com"
            disabled={disabled}
            aria-invalid={error ? true : undefined}
          />

          <InputGroupAddon>
            <AtSign aria-hidden="true" />
          </InputGroupAddon>

          <InputGroupAddon align="inline-end">
            <InputGroupButton
              variant="secondary"
              onClick={add}
              disabled={disabled}
            >
              <Plus aria-hidden="true" />
              Add
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {error ? (
          <FieldError>{error}</FieldError>
        ) : (
          <FieldDescription>
            Press Enter to add. A domain lets in every address that ends with
            it.
          </FieldDescription>
        )}
      </Field>

      {entries.length === 0 ? (
        <AllowlistEmpty onAdd={() => inputRef.current?.focus()} />
      ) : (
        <ItemGroup aria-label="Allowlist">
          {entries.map((entry) => (
            <AllowlistEntry
              key={entry}
              entry={entry}
              disabled={disabled}
              onRemove={() => onChange(entries.filter((e) => e !== entry))}
            />
          ))}
        </ItemGroup>
      )}
    </div>
  )
}

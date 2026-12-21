"use client"

import { Database, Eye, EyeOff, PlugZap } from "lucide-react"
import { useState } from "react"

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { Spinner } from "@workspace/ui/components/spinner"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

/** The new database's URL, hidden like a password (it holds one), with Check inside the field. */
export function DatabaseUrlField({
  value,
  onChange,
  onCheck,
  checking,
}: {
  value: string
  onChange: (value: string) => void
  onCheck: () => void
  checking: boolean
}) {
  const [shown, setShown] = useState(false)
  const toggle = shown ? "Hide URL" : "Show URL"

  return (
    <Field>
      <FieldLabel htmlFor="target-url">New database URL</FieldLabel>

      <InputGroup>
        <InputGroupInput
          id="target-url"
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return
            e.preventDefault()
            if (value.trim() && !checking) onCheck()
          }}
          placeholder="postgres://user:password@db.example.com:5432/vendra"
          autoComplete="off"
          spellCheck={false}
        />

        <InputGroupAddon>
          <Database aria-hidden="true" />
        </InputGroupAddon>

        <InputGroupAddon align="inline-end">
          <TooltipAction label={toggle}>
            <InputGroupButton
              size="icon-xs"
              aria-label={toggle}
              aria-pressed={shown}
              onClick={() => setShown((s) => !s)}
            >
              {shown ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </InputGroupButton>
          </TooltipAction>

          <InputGroupButton
            variant="secondary"
            disabled={!value.trim() || checking}
            onClick={onCheck}
          >
            {checking ? (
              <Spinner aria-hidden="true" />
            ) : (
              <PlugZap aria-hidden="true" />
            )}
            Check
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <FieldDescription>
        Any PostgreSQL, e.g. a managed one. Add ?sslmode=require if your
        provider asks for it.
      </FieldDescription>
    </Field>
  )
}

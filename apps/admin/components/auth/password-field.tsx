"use client"

import { Eye, EyeOff, LockKeyhole } from "lucide-react"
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
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

/**
 * A password input with a show/hide button. `isNew`: choosing a password, so the browser offers
 * to generate and save one. Required when new, or with `required`; the sign-in form leaves it
 * optional for its email code and link.
 */
export function PasswordField({
  id = "password",
  name = "password",
  label = "Password",
  isNew = false,
  required = isNew,
}: {
  id?: string
  name?: string
  label?: string
  isNew?: boolean
  required?: boolean
}) {
  const [shown, setShown] = useState(false)
  const toggle = shown ? "Hide password" : "Show password"

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>

      <InputGroup>
        <InputGroupInput
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? 8 : undefined}
          required={required}
        />

        <InputGroupAddon>
          <LockKeyhole aria-hidden="true" />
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
        </InputGroupAddon>
      </InputGroup>

      {isNew && <FieldDescription>At least 8 characters.</FieldDescription>}
    </Field>
  )
}

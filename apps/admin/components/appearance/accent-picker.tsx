"use client"

import { Hash } from "lucide-react"
import { useState } from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { RadioGroup } from "@workspace/ui/components/radio-group"

import { ACCENT_COLORS } from "@/config/accent-colors"
import { ACCENT_HEX } from "@/lib/appearance"

import { AccentSwatch } from "./accent-swatch"
import { ChoiceCard } from "./choice-card"

const isPreset = (value: string | null) =>
  ACCENT_COLORS.some((c) => c.value === value)

/** The default theme, a preset, or one built from any "#rrggbb". `value` is null for the default. */
export function AccentPicker({
  value,
  onChange,
}: {
  value: string | null
  onChange: (value: string | null) => void
}) {
  const [custom, setCustom] = useState(
    value && !isPreset(value) ? value.slice(1) : ""
  )
  const [customOn, setCustomOn] = useState(value !== null && !isPreset(value))
  const choice = customOn ? "custom" : (value ?? "default")
  const customOk = ACCENT_HEX.test(`#${custom}`)

  function choose(next: string) {
    setCustomOn(next === "custom")
    if (next === "default") onChange(null)
    else if (next !== "custom") onChange(next)
    else if (customOk) onChange(`#${custom.toLowerCase()}`)
  }

  function typeCustom(text: string) {
    const hex = text.replace(/^#/, "").slice(0, 6)
    setCustom(hex)
    if (ACCENT_HEX.test(`#${hex}`)) onChange(`#${hex.toLowerCase()}`)
  }

  return (
    <FieldSet className="gap-4">
      <FieldLegend variant="label">Theme</FieldLegend>

      <RadioGroup
        aria-label="Theme"
        value={choice}
        onValueChange={(next) => choose(String(next))}
        className="grid-cols-2 sm:grid-cols-4"
      >
        <ChoiceCard
          id="accent-default"
          value="default"
          title="Default"
          media={<AccentSwatch color={null} />}
        />

        {ACCENT_COLORS.map((color) => (
          <ChoiceCard
            key={color.value}
            id={`accent-${color.name.toLowerCase()}`}
            value={color.value}
            title={color.name}
            media={<AccentSwatch color={color.value} />}
          />
        ))}

        <ChoiceCard
          id="accent-custom"
          value="custom"
          title="Custom"
          media={<AccentSwatch color={customOk ? `#${custom}` : null} />}
        />
      </RadioGroup>

      {customOn && (
        <Field data-invalid={custom && !customOk ? true : undefined}>
          <FieldLabel htmlFor="accent-hex">Theme color</FieldLabel>

          <InputGroup className="max-w-48">
            <InputGroupInput
              id="accent-hex"
              value={custom}
              onChange={(e) => typeCustom(e.target.value)}
              placeholder="d61f5b"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={custom && !customOk ? true : undefined}
            />

            <InputGroupAddon>
              <Hash aria-hidden="true" />
            </InputGroupAddon>
          </InputGroup>

          {custom && !customOk ? (
            <FieldError>Enter 6 hex digits, like d61f5b.</FieldError>
          ) : (
            <FieldDescription>
              A hex color, like d61f5b. Gray colors make a neutral theme.
            </FieldDescription>
          )}
        </Field>
      )}
    </FieldSet>
  )
}

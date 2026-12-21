"use client"

import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { RadioGroup } from "@workspace/ui/components/radio-group"

import { THEME_OPTIONS } from "@/config/theme-options"

import { PreviewTile } from "./preview-tile"
import { ThemePreview } from "./theme-preview"

const subscribeNever = () => () => {}

/** Light, dark or the device's mode: each person's own, kept in this browser by next-themes. */
export function ThemeCard() {
  const { theme, setTheme } = useTheme()
  // The theme is only known in the browser. `null`, not undefined, keeps the group controlled.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mode</CardTitle>

        <CardDescription>
          Just for you, in this browser. Press D anywhere to switch between
          light and dark.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <RadioGroup
          aria-label="Mode"
          value={mounted ? (theme ?? "system") : null}
          onValueChange={(value) => setTheme(String(value))}
          className="sm:grid-cols-3"
        >
          {THEME_OPTIONS.map(({ value, title, description }) => (
            <PreviewTile
              key={value}
              id={`theme-${value}`}
              value={value}
              title={title}
              description={description}
              preview={<ThemePreview theme={value} />}
            />
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  )
}

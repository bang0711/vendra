"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { RadioGroup } from "@workspace/ui/components/radio-group"

import { SIDEBAR_VARIANT_OPTIONS } from "@/config/sidebar-variants"
import {
  SIDEBAR_VARIANT_COOKIE,
  sidebarVariantOf,
  type SidebarVariant,
} from "@/lib/sidebar-variant"

import { PreviewTile } from "./preview-tile"
import { SidebarPreview } from "./sidebar-preview"

/** The sidebar's layout: each person's own, in a cookie the server reads, so it never flashes. */
export function SidebarCard({ initial }: { initial: SidebarVariant }) {
  const router = useRouter()
  const [variant, setVariant] = useState(initial)
  const [, startRefresh] = useTransition()

  function choose(value: unknown) {
    const next = sidebarVariantOf(String(value))
    setVariant(next)
    document.cookie = `${SIDEBAR_VARIANT_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    startRefresh(() => router.refresh())
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sidebar</CardTitle>

        <CardDescription>Just for you, in this browser.</CardDescription>
      </CardHeader>

      <CardContent>
        <RadioGroup
          aria-label="Sidebar"
          value={variant}
          onValueChange={choose}
          className="sm:grid-cols-3"
        >
          {SIDEBAR_VARIANT_OPTIONS.map(({ value, title, description }) => (
            <PreviewTile
              key={value}
              id={`sidebar-${value}`}
              value={value}
              title={title}
              description={description}
              preview={<SidebarPreview variant={value} />}
            />
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  )
}

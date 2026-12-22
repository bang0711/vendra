"use client"

import { Cloud, Server } from "lucide-react"
import { useState } from "react"

import { RadioGroup } from "@workspace/ui/components/radio-group"
import { StorageProviderCard } from "@workspace/ui/components/storage/storage-provider-card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import {
  providerById,
  STORAGE_PROVIDERS,
} from "@workspace/ui/lib/storage-providers"

const GROUPS = [
  { group: "server", title: "On this server", icon: Server },
  { group: "cloud", title: "Cloud", icon: Cloud },
] as const

type Group = (typeof GROUPS)[number]["group"]

/** The storage provider, as selectable cards in two tabs: this server's options and cloud ones.
 * It opens on the chosen provider's tab. */
export function StorageProviderField({
  value,
  onValueChange,
  rustfs = true,
}: {
  value: string
  onValueChange: (value: string) => void
  /** Whether the built-in RustFS runs; it can't be picked when it doesn't. */
  rustfs?: boolean
}) {
  const [tab, setTab] = useState<Group>(() => providerById(value).group)

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setTab(v as Group)}
      className="@container gap-3"
    >
      <TabsList>
        {GROUPS.map(({ group, title, icon: Icon }) => (
          <TabsTrigger key={group} value={group}>
            <Icon aria-hidden="true" />

            {title}
          </TabsTrigger>
        ))}
      </TabsList>

      {GROUPS.map(({ group, title }) => (
        <TabsContent key={group} value={group}>
          <RadioGroup
            aria-label={`Storage provider: ${title}`}
            value={value}
            onValueChange={(v) => onValueChange(String(v))}
            className="grid grid-cols-1 gap-2 @md:grid-cols-2 @4xl:grid-cols-3"
          >
            {STORAGE_PROVIDERS.filter((p) => p.group === group).map((p) => (
              <StorageProviderCard
                key={p.id}
                provider={p}
                disabled={p.kind === "rustfs" && !rustfs}
              />
            ))}
          </RadioGroup>
        </TabsContent>
      ))}
    </Tabs>
  )
}

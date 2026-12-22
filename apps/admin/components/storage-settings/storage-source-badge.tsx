import { Badge } from "@workspace/ui/components/reui/badge"

import { STORAGE_SOURCES } from "@/config/storage-sources"
import type { StorageSource } from "@/lib/storage-settings"

export function StorageSourceBadge({ source }: { source: StorageSource }) {
  const { label, variant } = STORAGE_SOURCES[source]
  return <Badge variant={variant}>{label}</Badge>
}

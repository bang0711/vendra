import { Badge } from "@workspace/ui/components/reui/badge"

import { EMAIL_SOURCES } from "@/config/email-sources"
import type { EmailSource } from "@/lib/email-settings"

export function EmailSourceBadge({ source }: { source: EmailSource }) {
  const { label, variant } = EMAIL_SOURCES[source]
  return <Badge variant={variant}>{label}</Badge>
}

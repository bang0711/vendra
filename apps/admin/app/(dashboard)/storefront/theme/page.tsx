import type { Metadata } from "next"

import { PagePlaceholder } from "@/components/page-placeholder"

export const metadata: Metadata = { title: "Theme" }

export default function Page() {
  return <PagePlaceholder title="Theme" />
}

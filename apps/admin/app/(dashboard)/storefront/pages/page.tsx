import type { Metadata } from "next"

import { PagePlaceholder } from "@/components/page-placeholder"

export const metadata: Metadata = { title: "Pages" }

export default function Page() {
  return <PagePlaceholder title="Pages" />
}

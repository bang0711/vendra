import { ExternalLink } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

const STOREFRONT_URL = process.env.NEXT_PUBLIC_STOREFRONT_URL

export function ViewStoreButton() {
  if (!STOREFRONT_URL) return null
  return (
    <Button
      variant="outline"
      size="sm"
      nativeButton={false}
      render={<a href={STOREFRONT_URL} target="_blank" rel="noreferrer" />}
    >
      View store
      <ExternalLink aria-hidden="true" />
    </Button>
  )
}

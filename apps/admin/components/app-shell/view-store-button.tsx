import { ExternalLink } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

export function ViewStoreButton() {
  // Read per request (a server component), so one image works on any domain.
  const STOREFRONT_URL = process.env.STOREFRONT_URL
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

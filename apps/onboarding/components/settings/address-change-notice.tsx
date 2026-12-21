import { Info } from "lucide-react"

import { Alert, AlertDescription } from "@workspace/ui/components/reui/alert"

/** A new admin address: sessions and social sign-in's redirect URIs belong to the old one. */
export function AddressChangeNotice() {
  return (
    <Alert variant="info">
      <Info aria-hidden="true" />

      <AlertDescription>
        Everyone signs in again at the new address. For social sign-in, add the
        new redirect URI (Admin &gt; Sign-in &gt; Configure) in each
        provider&apos;s console.
      </AlertDescription>
    </Alert>
  )
}

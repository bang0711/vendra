import { FieldSeparator } from "@workspace/ui/components/field"

/**
 * "or" between ways to sign in: social buttons and the email form, or the email form's buttons.
 * Its label hides the line behind it with a background; the card's, since it sits on a card.
 */
export function OrDivider() {
  return (
    <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
      or
    </FieldSeparator>
  )
}

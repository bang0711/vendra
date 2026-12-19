import type { ComponentProps } from "react"

import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"

/**
 * Full-width submit button. `pending` shows the spinner on this button; `disabled` covers the
 * case where another button of the same form is the one running. `name`/`value` tell the
 * form's submit handler which button was pressed.
 */
export function SubmitButton({
  pending,
  disabled,
  children,
  ...props
}: Pick<
  ComponentProps<typeof Button>,
  "variant" | "name" | "value" | "children"
> & {
  pending: boolean
  disabled?: boolean
}) {
  return (
    <Button
      type="submit"
      className="w-full"
      disabled={pending || disabled}
      {...props}
    >
      {pending && <Spinner aria-hidden="true" />}

      {children}
    </Button>
  )
}

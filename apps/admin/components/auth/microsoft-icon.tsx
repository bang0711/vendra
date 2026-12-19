import type { ComponentProps } from "react"

/** Microsoft's four-square logo, in its brand colours. */
export function MicrosoftIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 23 23" aria-hidden="true" {...props}>
      <path fill="#F25022" d="M1 1h10v10H1z" />

      <path fill="#7FBA00" d="M12 1h10v10H12z" />

      <path fill="#00A4EF" d="M1 12h10v10H1z" />

      <path fill="#FFB900" d="M12 12h10v10H12z" />
    </svg>
  )
}

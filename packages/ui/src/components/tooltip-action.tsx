"use client"

import type { ComponentProps, ReactElement, ReactNode } from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

type TooltipActionProps = {
  /** Shown on hover and keyboard focus. Empty renders `children` alone, with no tooltip. */
  label?: ReactNode
  /** One element that takes a ref and props (Button, a link…); it becomes the trigger. */
  children: ReactElement
} & Pick<ComponentProps<typeof TooltipContent>, "side" | "align">

/** Wraps a control with a tooltip. Use this instead of the native `title` attribute. */
function TooltipAction({ label, children, side, align }: TooltipActionProps) {
  if (!label) return children
  return (
    <Tooltip>
      <TooltipTrigger render={children} />

      <TooltipContent side={side} align={align}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export { TooltipAction }
export type { TooltipActionProps }

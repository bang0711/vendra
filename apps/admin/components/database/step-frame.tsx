import type { ReactNode } from "react"

import { MOVE_STEPS } from "@/config/database-move"

/** One step's side of the move: which step, what it's for, its content, and its buttons. */
export function StepFrame({
  step,
  children,
  footer,
}: {
  step: (typeof MOVE_STEPS)[number]
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <section
      aria-labelledby={`move-step-${step.step}`}
      className="flex flex-col gap-6"
    >
      <header className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          {`Step ${step.step} of ${MOVE_STEPS.length}`}
        </p>

        <h3 id={`move-step-${step.step}`} className="text-sm font-medium">
          {step.title}
        </h3>

        <p className="text-sm text-muted-foreground">{step.intro}</p>
      </header>

      {children}

      {footer && (
        <footer className="flex items-center justify-between gap-2 border-t pt-4">
          {footer}
        </footer>
      )}
    </section>
  )
}

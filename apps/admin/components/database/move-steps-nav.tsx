import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@workspace/ui/components/reui/stepper"

import { MOVE_STEPS } from "@/config/database-move"

/** The move's steps, top to bottom, in a muted panel; `locked` while a copy runs or is done. */
export function MoveStepsNav({
  step,
  locked,
}: {
  step: number
  locked: boolean
}) {
  return (
    <StepperNav className="h-fit rounded-lg bg-muted/50 p-4">
      {MOVE_STEPS.map((s, i) => (
        <StepperItem
          key={s.step}
          step={s.step}
          completed={s.step < step}
          disabled={locked || s.step > step}
          className="items-start"
        >
          <StepperTrigger className="items-start gap-3 rounded-md text-left">
            <StepperIndicator>{s.step}</StepperIndicator>

            <span className="flex flex-col gap-1">
              <span className="flex h-6 items-center">
                <StepperTitle>{s.title}</StepperTitle>
              </span>

              <StepperDescription className="text-xs">
                {s.description}
              </StepperDescription>
            </span>
          </StepperTrigger>

          {i < MOVE_STEPS.length - 1 && (
            <StepperSeparator className="my-1 ml-2.5 h-6" />
          )}
        </StepperItem>
      ))}
    </StepperNav>
  )
}

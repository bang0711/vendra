import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@workspace/ui/components/reui/stepper"

import { STEPS } from "@/config/install-steps"

/** The step trail, top to bottom. Only finished steps can be clicked; none once the install
 * started. */
export function WizardNav({ step, locked }: { step: number; locked: boolean }) {
  return (
    <StepperNav>
      {STEPS.map((s, i) => (
        <StepperItem
          key={s.step}
          step={s.step}
          disabled={locked || s.step > step}
          className="relative items-start not-last:flex-1"
        >
          <StepperTrigger className="items-start gap-2.5 pb-8 last:pb-0">
            <StepperIndicator>{s.step}</StepperIndicator>

            <div className="mt-0.5 flex flex-col gap-1 text-left">
              <StepperTitle>{s.title}</StepperTitle>

              <StepperDescription>{s.description}</StepperDescription>
            </div>
          </StepperTrigger>

          {i < STEPS.length - 1 && (
            <StepperSeparator className="absolute inset-y-0 top-7 left-3 -order-1 m-0 -translate-x-1/2 group-data-[orientation=vertical]/stepper-nav:h-[calc(100%-2rem)] group-data-[state=completed]/step:bg-primary" />
          )}
        </StepperItem>
      ))}
    </StepperNav>
  )
}

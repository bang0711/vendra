import {
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@workspace/ui/components/reui/stepper"

import { STEPS } from "@/config/install-steps"

/** The step trail. Only finished steps can be clicked; none once the install started. */
export function WizardNav({ step, locked }: { step: number; locked: boolean }) {
  return (
    <StepperNav>
      {STEPS.map((s, i) => (
        <StepperItem
          key={s.step}
          step={s.step}
          disabled={locked || s.step > step}
        >
          <StepperTrigger className="flex-col sm:flex-row">
            <StepperIndicator>{s.step}</StepperIndicator>

            <StepperTitle>{s.title}</StepperTitle>
          </StepperTrigger>

          {i < STEPS.length - 1 && <StepperSeparator className="mx-2" />}
        </StepperItem>
      ))}
    </StepperNav>
  )
}

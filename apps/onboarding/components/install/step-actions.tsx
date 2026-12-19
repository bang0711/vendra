import { Button } from "@workspace/ui/components/button"

/** Back and Continue under a step's form; Continue submits it, so the browser checks the fields first. */
export function StepActions({ onBack }: { onBack?: () => void }) {
  return (
    <div className="flex justify-between gap-2">
      {onBack ? (
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
      ) : (
        <span />
      )}

      <Button type="submit">Continue</Button>
    </div>
  )
}

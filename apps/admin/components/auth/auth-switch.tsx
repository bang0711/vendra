/** "New here? Create an account" under the form: switches between sign-in and sign-up. */
export function AuthSwitch({
  question,
  action,
  onClick,
}: {
  question: string
  action: string
  onClick: () => void
}) {
  return (
    <p className="flex justify-center gap-1 text-sm text-muted-foreground">
      <span>{question}</span>

      <button
        type="button"
        onClick={onClick}
        className="font-medium text-foreground underline-offset-4 transition-colors hover:underline"
      >
        {action}
      </button>
    </p>
  )
}

/**
 * Decoration behind the auth card: soft, blurred brand-colour light at the edges (static).
 * -z-10, inside AuthShell's `isolate`: positioned, it would otherwise paint over the card.
 */
export function AuthBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-48 -left-40 size-[38rem] rounded-full bg-brand/30 blur-[120px]" />

      <div className="absolute -right-48 -bottom-56 size-[44rem] rounded-full bg-brand/20 blur-[140px]" />

      <div className="absolute top-1/4 right-1/4 size-[22rem] rounded-full bg-brand/10 blur-[100px]" />
    </div>
  )
}

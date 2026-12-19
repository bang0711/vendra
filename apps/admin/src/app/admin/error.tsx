"use client"

export default function AdminError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <div role="alert" className="flex max-w-lg flex-col items-start gap-3">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      {/* Production hides server error text, so name the usual causes. */}
      <p className="text-zinc-600">
        Check the form: a name is required, and images must be PNG, JPEG, WebP
        or GIF up to 2 MB.
      </p>
      {error instanceof Error && (
        <p className="text-sm text-zinc-400">{error.message}</p>
      )}
      <button
        onClick={retry}
        className="rounded-md border border-zinc-300 px-4 py-2"
      >
        Try again
      </button>
    </div>
  )
}

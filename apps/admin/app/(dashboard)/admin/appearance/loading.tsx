import { Skeleton } from "@workspace/ui/components/skeleton"

/** Mirrors the page: header, the Theme card, then the Brand card. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />

        <Skeleton className="h-4 w-80" />
      </div>

      <div className="flex flex-col gap-8">
        <Skeleton className="h-40 w-full" />

        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  )
}

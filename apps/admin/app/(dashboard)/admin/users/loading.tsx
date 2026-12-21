import { Skeleton } from "@workspace/ui/components/skeleton"

/** Mirrors the page: header, then a few user rows. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-32" />

        <Skeleton className="h-4 w-80" />
      </div>

      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />

        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  )
}

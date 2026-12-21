import { Skeleton } from "@workspace/ui/components/skeleton"

/** Mirrors the page: header, the state tabs, then the list. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-24" />

        <Skeleton className="h-4 w-80" />
      </div>

      <Skeleton className="h-8 w-full max-w-2xl" />

      <Skeleton className="h-96 w-full" />
    </div>
  )
}

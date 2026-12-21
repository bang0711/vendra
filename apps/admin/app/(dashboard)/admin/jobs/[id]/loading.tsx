import { Skeleton } from "@workspace/ui/components/skeleton"

/** Mirrors the page: back link and header, then progress and log beside the details. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-20" />

        <Skeleton className="h-8 w-48" />

        <Skeleton className="h-4 w-80" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-56 w-full" />

          <Skeleton className="h-96 w-full" />
        </div>

        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  )
}

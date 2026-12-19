import { Skeleton } from "@workspace/ui/components/skeleton"

/** Mirrors the page: header, then settings cards beside the preview. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-32" />

        <Skeleton className="h-4 w-80" />
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-80 w-full" />

          <Skeleton className="h-48 w-full" />
        </div>

        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  )
}

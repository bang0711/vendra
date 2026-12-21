import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

/** Stand-in until the storefront is built. */
export default function Page() {
  return (
    <main className="flex min-h-svh p-6">
      <Empty className="flex-1">
        <EmptyHeader>
          <EmptyTitle role="heading" aria-level={1}>
            This shop isn&apos;t open yet
          </EmptyTitle>

          <EmptyDescription>It&apos;s still being set up.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </main>
  )
}

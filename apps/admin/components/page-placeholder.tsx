import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

/** Stand-in for a section that is not built yet. */
export function PagePlaceholder({ title }: { title: string }) {
  return (
    <Empty className="flex-1">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>

        <EmptyDescription>This section is coming soon.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

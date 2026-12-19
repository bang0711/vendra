import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@workspace/ui/components/item"

/** What the install will use, as label/value rows. */
export function ReviewList({
  rows,
}: {
  rows: { label: string; value: string }[]
}) {
  return (
    <ItemGroup role="list">
      {rows.map((row) => (
        <Item key={row.label} variant="outline" size="sm" role="listitem">
          <ItemContent>
            <ItemDescription>{row.label}</ItemDescription>

            <ItemTitle className="break-all">{row.value}</ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}

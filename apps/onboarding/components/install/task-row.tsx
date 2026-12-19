import { CircleCheck, CircleDashed, CircleX } from "lucide-react"

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import { Spinner } from "@workspace/ui/components/spinner"

import type { TaskState } from "@/hooks/use-install"

const ICONS: Record<TaskState, React.ReactNode> = {
  pending: <CircleDashed className="text-muted-foreground" />,
  running: <Spinner />,
  done: <CircleCheck className="text-success" />,
  failed: <CircleX className="text-destructive" />,
}

const STATE_LABEL: Record<TaskState, string> = {
  pending: "Waiting",
  running: "In progress",
  done: "Done",
  failed: "Failed",
}

/** One install task with its state icon. */
export function TaskRow({
  title,
  description,
  state,
}: {
  title: string
  description: string
  state: TaskState
}) {
  return (
    <Item variant="outline" size="sm" role="listitem">
      <ItemMedia variant="icon" aria-label={STATE_LABEL[state]} role="img">
        {ICONS[state]}
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{title}</ItemTitle>

        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
    </Item>
  )
}

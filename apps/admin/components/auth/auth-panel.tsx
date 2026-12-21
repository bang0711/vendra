import type { ReactNode } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

/** The card of every auth page: a heading, a short description, the body, an optional footer. */
export function AuthPanel({
  title,
  description,
  footer,
  children,
}: {
  title: string
  description: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={1}>
          {title}
        </CardTitle>

        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">{children}</CardContent>

      {footer && (
        <CardFooter className="justify-center text-center text-xs text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}

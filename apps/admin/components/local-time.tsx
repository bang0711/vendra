"use client"

import { useSyncExternalStore } from "react"

const noop = () => () => {}

const FORMATS = {
  datetime: { dateStyle: "medium", timeStyle: "medium" },
  time: { timeStyle: "medium" },
} as const

/** A moment in the viewer's own time zone; the server, which doesn't know it, shows UTC. */
export function LocalTime({
  iso,
  format = "datetime",
}: {
  iso: string
  format?: keyof typeof FORMATS
}) {
  const inBrowser = useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
  const text = new Date(iso).toLocaleString("en-US", {
    ...FORMATS[format],
    timeZone: inBrowser ? undefined : "UTC",
  })
  return <time dateTime={iso}>{inBrowser ? text : `${text} UTC`}</time>
}

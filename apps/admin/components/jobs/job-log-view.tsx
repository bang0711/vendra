"use client"

import { useEffect, useRef } from "react"

import { LocalTime } from "@/components/local-time"
import type { JobLogLine } from "@/lib/jobs"

const LEVEL_CLASS = {
  info: "",
  warn: "text-warning",
  error: "text-destructive",
}

/** A job's log, oldest first, split by attempt; it follows new lines while scrolled to the end. */
export function JobLogView({ lines }: { lines: JobLogLine[] }) {
  const box = useRef<HTMLDivElement>(null)
  const atEnd = useRef(true)

  useEffect(() => {
    const el = box.current
    if (el && atEnd.current) el.scrollTop = el.scrollHeight
  }, [lines])

  return (
    <div
      ref={box}
      onScroll={(event) => {
        const el = event.currentTarget
        atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
      }}
      className="max-h-96 overflow-y-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs"
      role="log"
      aria-label="Job log"
    >
      <ol className="flex flex-col gap-1">
        {lines.map((line, i) => (
          <li key={line.id} className="flex flex-col gap-1">
            {line.attempt !== lines[i - 1]?.attempt && (
              <span className="pt-1 text-muted-foreground">
                {`— Attempt ${line.attempt} —`}
              </span>
            )}

            <span className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="text-muted-foreground">
                <LocalTime iso={line.at} format="time" />
              </span>

              <span className={`break-words ${LEVEL_CLASS[line.level]}`}>
                {line.message}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

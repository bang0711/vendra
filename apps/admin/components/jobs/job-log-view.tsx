"use client"

import { useEffect, useRef } from "react"

import { ScrollArea } from "@workspace/ui/components/scroll-area"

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

  // ScrollArea's viewport is the element that scrolls; it isn't exposed, so find it from inside.
  const viewport = () =>
    box.current?.closest<HTMLElement>('[data-slot="scroll-area-viewport"]')

  useEffect(() => {
    const el = viewport()
    if (!el) return
    const track = () => {
      atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
    }
    el.addEventListener("scroll", track, { passive: true })
    return () => el.removeEventListener("scroll", track)
  }, [])

  useEffect(() => {
    const el = viewport()
    if (el && atEnd.current) el.scrollTop = el.scrollHeight
  }, [lines])

  return (
    // flex-col lets the viewport shrink to max-h-96 and scroll.
    <ScrollArea className="flex max-h-96 flex-col rounded-lg border bg-muted/50 font-mono text-xs">
      <div ref={box} className="p-3" role="log" aria-label="Job log">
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
    </ScrollArea>
  )
}

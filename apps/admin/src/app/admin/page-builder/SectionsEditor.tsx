"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import type { Product } from "@/lib/data"
import type { Section } from "@/lib/sections"
import { Sections } from "../../Sections"
import { button, IMAGE_ACCEPT, input, label } from "../ui"

// `uid` keeps each row's DOM (and its chosen file) attached to the right section when reordering.
type Row = Section & { uid: number }

const blank: Record<Section["type"], Section> = {
  hero: { type: "hero", heading: "New headline", subheading: "" },
  products: { type: "products", title: "Products" },
  text: { type: "text", body: "" },
}

let nextUid = 0
const toRow = (s: Section): Row => ({ ...s, uid: nextUid++ })

export function SectionsEditor({
  initial,
  products,
  accentColor,
  saveAction,
}: {
  initial: Section[]
  products: Product[]
  accentColor: string
  saveAction: (formData: FormData) => Promise<void>
}) {
  const [rows, setRows] = useState(() => initial.map(toRow))

  const update = (uid: number, patch: Partial<Section>) =>
    setRows((rs) =>
      rs.map((r) => (r.uid === uid ? ({ ...r, ...patch } as Row) : r))
    )
  const move = (i: number, by: number) =>
    setRows((rs) => {
      const next = [...rs]
      ;[next[i], next[i + by]] = [next[i + by], next[i]]
      return next
    })

  return (
    <div className="grid gap-8 xl:grid-cols-[24rem_1fr]">
      <form action={saveAction} className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Page</h1>
        <input type="hidden" name="sections" value={JSON.stringify(rows)} />

        {rows.map((r, i) => (
          <fieldset
            key={r.uid}
            className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4"
          >
            <div className="flex items-center gap-2">
              <h2 className="flex-1 font-medium capitalize">{r.type}</h2>
              <button
                type="button"
                aria-label="Move up"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                className="px-2 disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="Move down"
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
                className="px-2 disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                aria-label="Remove section"
                onClick={() =>
                  setRows((rs) => rs.filter((x) => x.uid !== r.uid))
                }
                className="px-2 text-red-600"
              >
                ✕
              </button>
            </div>

            {r.type === "hero" && (
              <>
                <label className={label}>
                  Heading
                  <input
                    value={r.heading}
                    onChange={(e) => update(r.uid, { heading: e.target.value })}
                    maxLength={200}
                    className={input}
                  />
                </label>
                <label className={label}>
                  Subheading
                  <input
                    value={r.subheading}
                    onChange={(e) =>
                      update(r.uid, { subheading: e.target.value })
                    }
                    maxLength={500}
                    className={input}
                  />
                </label>
                <label className={label}>
                  Background image{" "}
                  {r.imageId && (
                    <span className="font-normal text-zinc-500">
                      (set; choose a file to replace)
                    </span>
                  )}
                  <input
                    type="file"
                    name={`heroImage-${i}`}
                    accept={IMAGE_ACCEPT}
                  />
                </label>
              </>
            )}
            {r.type === "products" && (
              <label className={label}>
                Title
                <input
                  value={r.title}
                  onChange={(e) => update(r.uid, { title: e.target.value })}
                  maxLength={200}
                  className={input}
                />
              </label>
            )}
            {r.type === "text" && (
              <label className={label}>
                Text
                <textarea
                  value={r.body}
                  onChange={(e) => update(r.uid, { body: e.target.value })}
                  rows={4}
                  maxLength={2000}
                  className={input}
                />
              </label>
            )}
          </fieldset>
        ))}

        <div className="flex flex-wrap gap-2">
          {(Object.keys(blank) as Section["type"][]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setRows((rs) => [...rs, toRow(blank[type])])}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm capitalize hover:bg-zinc-100"
            >
              + {type}
            </button>
          ))}
        </div>
        <SaveButton />
      </form>

      <div
        className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
        style={{ "--accent": accentColor } as React.CSSProperties}
      >
        <p className="border-b border-zinc-200 px-4 py-2 text-sm text-zinc-500">
          Preview
        </p>
        <Sections sections={rows} products={products} />
      </div>
    </div>
  )
}

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <button disabled={pending} className={`${button} disabled:opacity-50`}>
      {pending ? "Saving…" : "Save page"}
    </button>
  )
}

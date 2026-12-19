import { test } from "node:test"
import assert from "node:assert/strict"
import { parseSections } from "./sections.ts"

test("keeps known sections in order and drops unknown types and fields", () => {
  const out = parseSections(
    JSON.stringify([
      { type: "text", body: "hi", evil: "<script>" },
      { type: "script", src: "x" },
      { type: "hero", heading: "H", subheading: 5, imageId: "not-a-uuid" },
      { type: "products", title: "All" },
    ])
  )
  assert.deepEqual(out, [
    { type: "text", body: "hi" },
    { type: "hero", heading: "H", subheading: "" },
    { type: "products", title: "All" },
  ])
})

test("keeps a valid image id", () => {
  const id = "123e4567-e89b-12d3-a456-426614174000"
  assert.equal(
    (
      parseSections(JSON.stringify([{ type: "hero", imageId: id }]))[0] as {
        imageId?: string
      }
    ).imageId,
    id
  )
})

test("rejects non-arrays and bad JSON", () => {
  assert.throws(() => parseSections("{}"))
  assert.throws(() => parseSections("nope"))
})

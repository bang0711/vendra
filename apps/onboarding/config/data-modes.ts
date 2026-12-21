import type { DataMode } from "@/lib/install-types"

/** The choices when the database changes, as selectable cards. */
export const DATA_MODES: {
  value: DataMode
  title: string
  description: string
}[] = [
  {
    value: "copy",
    title: "Copy the shop's data",
    description:
      "Vendra stops for a moment, copies everything into the new database, then switches to it. The old database keeps its copy.",
  },
  {
    value: "empty",
    title: "Start with an empty shop",
    description:
      "Nothing is copied. You create a new owner account below; the old database keeps the old shop.",
  },
  {
    value: "keep",
    title: "Use the data already there",
    description:
      "The new database already holds a Vendra shop, e.g. one you used before. Vendra switches to it as it is.",
  },
]

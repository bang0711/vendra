/** Up to 2 capital letters for an avatar: "Ann Lee" -> "AL". */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

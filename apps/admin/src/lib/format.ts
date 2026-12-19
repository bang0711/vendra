// Client-safe helpers (data.ts pulls in the database driver).

// shortcut: USD only, add a shop currency field when selling elsewhere.
export const formatPrice = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100
  )

export const imageUrl = (id: string) => `/img/${id}`

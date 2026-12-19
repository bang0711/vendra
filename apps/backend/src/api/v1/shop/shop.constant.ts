/** Lowercase letters, digits and inner hyphens: safe in a URL path and as a subdomain. */
export const SLUG_PATTERN = "^[a-z0-9]([a-z0-9-]*[a-z0-9])?$"

/** Slugs a shop can't take, because the platform uses those addresses itself. */
export const RESERVED_SLUGS = [
  "admin",
  "api",
  "app",
  "www",
  "mail",
  "help",
  "vendra",
]

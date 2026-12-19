import { createHash, timingSafeEqual } from "node:crypto"

const digest = (s: string) => createHash("sha256").update(s).digest()

/** Checks an HTTP Basic `Authorization` header against ADMIN_PASSWORD (any username). */
export function isAdmin(authorization: string | null): boolean {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected || !authorization?.startsWith("Basic ")) return false
  const decoded = Buffer.from(authorization.slice(6), "base64").toString()
  const password = decoded.slice(decoded.indexOf(":") + 1)
  return timingSafeEqual(digest(password), digest(expected))
}

/** Where people will open each app, e.g. https://admin.example.com; the storefront is optional. */
export type Addresses = {
  adminUrl: string
  storefront: boolean
  storefrontUrl: string
}

/** The install's own Postgres container, or an external database by its URL. */
export type Database = { external: boolean; url: string }

/** off: emails are printed in the backend log; mailpit: a test inbox catches them. */
export type EmailMode = "off" | "smtp" | "mailpit"

/** Email for sign-in codes and links. host, port, user and pass count only in smtp mode;
 * inboxPort only in mailpit mode; from in both. */
export type Smtp = {
  mode: EmailMode
  host: string
  port: string
  user: string
  pass: string
  from: string
  inboxPort: string
}

/** The admin's first account; it owns the admin. */
export type Owner = { email: string; password: string }

export type ActionResult = { ok: true } | { ok: false; error: string }

/** A database connection test: what was found there, or why it failed. */
export type TestResult =
  { ok: true; detail: string } | { ok: false; error: string }

/** What happens to the shop's data when the database changes. copy: into the new one; empty:
 * a fresh shop with a new owner; keep: use the Vendra data the new one already holds. */
export type DataMode = "copy" | "empty" | "keep"

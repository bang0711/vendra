import "server-only"

import { randomBytes } from "node:crypto"

import {
  providerById,
  storageSettings,
  type StorageDraft,
} from "@workspace/ui/lib/storage-providers"

import { INBOX_FROM } from "@/config/email-modes"

import type { Addresses, Database, Owner, Smtp } from "./install-types"

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string }

const fail = (error: string) => ({ ok: false, error }) as const

// Values go into .env single-quoted, where nothing can be escaped.
const ENV_SAFE = /^[^'\r\n]*$/

function parseUrl(label: string, raw: string): Parsed<URL> {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return fail(
      `${label}: enter a full address, like https://admin.example.com.`
    )
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    return fail(`${label}: start it with http:// or https://.`)
  if (url.pathname !== "/" || url.search || url.hash || url.username)
    return fail(`${label}: use only the address, with no path after it.`)
  if (url.protocol === "https:" && url.port)
    return fail(`${label}: leave the port out; https:// runs on port 443.`)
  return { ok: true, value: url }
}

/** The .env lines for the addresses (storefront ones empty when it's off), or what's wrong. */
export function addressesEnv(input: Addresses): Parsed<Record<string, string>> {
  const admin = parseUrl("Admin address", input.adminUrl)
  if (!admin.ok) return admin
  let store: URL | null = null
  if (input.storefront) {
    const parsed = parseUrl("Storefront address", input.storefrontUrl)
    if (!parsed.ok) return parsed
    store = parsed.value
    if (admin.value.hostname === store.hostname)
      return fail("Give the admin and the storefront different addresses.")
  }

  // Caddy listens on 80 inside its container; one published port serves every http:// site.
  const httpPorts = new Set(
    [admin.value, store]
      .filter((url) => url?.protocol === "http:")
      .map((url) => url?.port || "80")
  )
  if (httpPorts.size > 1)
    return fail("Use the same port for both http:// addresses.")

  const site = (url: URL) => `${url.protocol}//${url.hostname}`
  return {
    ok: true,
    value: {
      ADMIN_URL: admin.value.origin,
      STOREFRONT_URL: store?.origin ?? "",
      ADMIN_SITE: site(admin.value),
      STOREFRONT_SITE: store ? site(store) : "",
      HTTP_PORT: [...httpPorts][0] ?? "80",
      HTTPS_PORT: "443",
    },
  }
}

const LOCALHOST = ["localhost", "127.0.0.1", "[::1]"]

/** Where uploaded files go, as .env lines, or what's wrong. An empty secret keeps the one in
 * `previous` for the same provider. The built-in RustFS keeps its keys from `previous` too, so
 * files saved there stay readable. */
export function storageEnv(
  draft: StorageDraft,
  previous: Record<string, string>
): Parsed<Record<string, string>> {
  const provider = providerById(draft.preset)
  const settings = storageSettings(draft)
  const secret =
    settings.secret ||
    (previous.STORAGE_PRESET === settings.preset
      ? (previous.STORAGE_SECRET_KEY ?? "")
      : "")
  const values = { ...settings, secret }

  for (const [name, field] of Object.entries(provider.fields)) {
    const value = values[name as keyof typeof values]
    const required =
      name === "region"
        ? provider.fields.region?.required
        : name !== "endpoint" || provider.kind !== "uploadcare"
    if (required && !value) return fail(`Storage: enter the ${field.label}.`)
    if (!ENV_SAFE.test(value) || value.length > 2000)
      return fail(`Storage: ${field.label} can't contain ' or line breaks.`)
  }
  if (settings.region && !/^[a-z0-9-]+$/.test(settings.region))
    return fail("Storage: a region has only lowercase letters, digits and -.")
  if (settings.endpoint) {
    let url: URL
    try {
      url = new URL(settings.endpoint)
    } catch {
      return fail("Storage: enter the address like https://s3.example.com.")
    }
    if (url.protocol !== "http:" && url.protocol !== "https:")
      return fail("Storage: start the address with http:// or https://.")
    // The backend runs in a container, where localhost is the container itself.
    if (LOCALHOST.includes(url.hostname))
      return fail(
        "Storage: localhost is the backend's own container here. For a server on this machine, use host.docker.internal."
      )
  }

  const rustfs = settings.kind === "rustfs"
  const key = (bytes: number) => randomBytes(bytes).toString("hex")
  return {
    ok: true,
    value: {
      STORAGE_KIND: settings.kind,
      STORAGE_PRESET: settings.preset,
      STORAGE_ENDPOINT: settings.endpoint,
      STORAGE_REGION: settings.region,
      STORAGE_BUCKET: settings.bucket,
      STORAGE_ACCESS_KEY: settings.accessKey,
      STORAGE_SECRET_KEY: secret,
      RUSTFS_ENDPOINT: rustfs ? "http://rustfs:9000" : "",
      RUSTFS_ACCESS_KEY: previous.RUSTFS_ACCESS_KEY || key(10),
      RUSTFS_SECRET_KEY: previous.RUSTFS_SECRET_KEY || key(24),
    },
  }
}

/** The .env line for the database: empty for the install's own Postgres. */
export function databaseEnv(input: Database): Parsed<Record<string, string>> {
  if (!input.external) return { ok: true, value: { DATABASE_URL: "" } }

  const raw = input.url.trim()
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return fail(
      "Database URL: enter it like postgres://user:password@host:5432/vendra."
    )
  }
  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:")
    return fail("Database URL: start it with postgres://.")
  if (!url.hostname || !ENV_SAFE.test(raw) || raw.length > 2000)
    return fail("Database URL: enter a host, with no ' or line breaks.")
  // The backend runs in a container, where localhost is the container itself.
  if (LOCALHOST.includes(url.hostname))
    return fail(
      "Database URL: localhost is the backend's own container here. For a database on this server, use host.docker.internal."
    )
  return { ok: true, value: { DATABASE_URL: raw } }
}

/** The .env lines for email; all empty when it's off, the mailpit service for the test inbox. */
export function smtpEnv(input: Smtp): Parsed<Record<string, string>> {
  if (input.mode === "off")
    return {
      ok: true,
      value: {
        SMTP_HOST: "",
        SMTP_PORT: "",
        SMTP_USER: "",
        SMTP_PASS: "",
        MAIL_FROM: "",
      },
    }

  if (input.mode === "mailpit") {
    const inboxPort = Number(input.inboxPort)
    if (!Number.isInteger(inboxPort) || inboxPort < 1 || inboxPort > 65535)
      return fail("Inbox port: enter a number from 1 to 65535.")
    if (!ENV_SAFE.test(input.from) || input.from.length > 500)
      return fail("From can't contain ' or line breaks.")

    return {
      ok: true,
      value: {
        SMTP_HOST: "mailpit",
        SMTP_PORT: "1025",
        SMTP_USER: "",
        SMTP_PASS: "",
        MAIL_FROM: input.from.trim() || INBOX_FROM,
        MAILPIT_PORT: String(inboxPort),
      },
    }
  }

  const host = input.host.trim()
  const port = Number(input.port)
  const fields = [input.user, input.pass, input.from]
  if (!/^[a-z0-9.-]+$/i.test(host))
    return fail("SMTP host: enter a host name, like smtp.resend.com.")
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    return fail("SMTP port: enter a number from 1 to 65535.")
  if (!fields.every((f) => ENV_SAFE.test(f) && f.length <= 500))
    return fail("SMTP fields can't contain ' or line breaks.")
  if (!input.from.trim() && !input.user.includes("@"))
    return fail("Enter a From address: the SMTP user isn't an email address.")

  return {
    ok: true,
    value: {
      SMTP_HOST: host,
      SMTP_PORT: String(port),
      SMTP_USER: input.user,
      SMTP_PASS: input.pass,
      MAIL_FROM: input.from.trim(),
    },
  }
}

export function checkOwner({ email, password }: Owner): Parsed<Owner> {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()))
    return fail("Enter a valid email address.")
  // Better Auth's default password limits.
  if (password.length < 8 || password.length > 128)
    return fail("Use a password of 8 to 128 characters.")
  return { ok: true, value: { email: email.trim(), password } }
}

import nodemailer from "nodemailer"

import { prisma } from "../../../lib/prisma"
import { open, seal } from "../../../lib/secret-box"

type Smtp = {
  host: string
  port: number
  /** TLS from the start; unset: only on port 465 (587 and 25 upgrade with STARTTLS). */
  secure?: boolean
  user: string
  pass: string
  from: string
}

type Source = "admin" | "installer" | "off"

type Update = {
  host: string
  port: number
  user: string
  pass?: string
  from: string
}

const ID = 1

// A wrong host or port fails within seconds instead of nodemailer's 2-minute default.
const TIMEOUTS = {
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 30_000,
}

/** The sender: `from`, or the user name when it's an email address; "" when neither works. */
const sender = ({ from, user }: Pick<Smtp, "from" | "user">) =>
  from.trim() || (user.includes("@") ? `"Vendra" <${user}>` : "")

// The installer's SMTP_* values; checked once at startup, as before Admin > Email existed.
const installer: Smtp | null = (() => {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE } = process.env
  if (!SMTP_HOST) return null
  const smtp = {
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE ? SMTP_SECURE === "true" : undefined,
    user: process.env.SMTP_USER ?? "",
    pass: process.env.SMTP_PASS ?? "",
    from: process.env.MAIL_FROM ?? "",
  }
  if (!Number.isInteger(smtp.port) || !sender(smtp))
    throw new Error(
      "SMTP_PORT must be a number, and MAIL_FROM or SMTP_USER must be set"
    )
  return smtp
})()

if (!installer && process.env.NODE_ENV === "production") {
  console.warn(
    "[mail] SMTP_HOST is not set: until a server is set on Admin > Email, emails are printed in this log, not sent"
  )
}

const connect = (smtp: Smtp) =>
  nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure ?? smtp.port === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    ...TIMEOUTS,
  })

type Active = {
  source: Source
  smtp: Smtp | null
  transport: ReturnType<typeof connect> | null
}

// Every sign-in email reads this, so keep it in memory until the settings change.
// shortcut: per process; with >1 API instance, a change reaches the others only on restart.
let cached: Promise<Active> | null = null

async function load(): Promise<Active> {
  const row = await prisma.emailSettings.findUnique({ where: { id: ID } })
  const smtp: Smtp | null = row
    ? { ...row, pass: row.pass ? await open(row.pass) : "" }
    : installer
  const source = row ? "admin" : installer ? "installer" : "off"
  return { source, smtp, transport: smtp && connect(smtp) }
}

function active() {
  cached ??= load().catch((error) => {
    cached = null // don't keep a failed read
    throw error
  })
  return cached
}

function invalidate() {
  void cached?.then((a) => a.transport?.close()).catch(() => {})
  cached = null
}

const reason = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/** The settings in `body`, with the current password when it's left out, or what's wrong. */
async function resolve(
  body: Update
): Promise<{ smtp: Smtp } | { error: string }> {
  const current = (await active()).smtp
  // Else a stolen owner session could send the stored password to a server it controls.
  if (body.pass === undefined && current?.pass && body.host !== current.host)
    return { error: "Enter the password again: the host changed." }
  const smtp: Smtp = { ...body, pass: body.pass ?? current?.pass ?? "" }
  if (!sender(smtp))
    return { error: "Enter a From address: the user name isn't an email." }
  return { smtp }
}

export const EmailSettingsService = {
  /** What Admin > Email shows; the password itself never leaves the server. */
  async get() {
    const { source, smtp } = await active()
    return {
      source,
      host: smtp?.host ?? "",
      port: smtp?.port ?? 587,
      user: smtp?.user ?? "",
      from: smtp?.from ?? "",
      hasPassword: Boolean(smtp?.pass),
    }
  },

  /** The SMTP connection and sender to use now; null when email is off. */
  async transport() {
    const { smtp, transport } = await active()
    return smtp && transport ? { transport, from: sender(smtp) } : null
  },

  /**
   * Checks that the server accepts the login, then saves. Returns an error message instead
   * when it doesn't, so a typo can't switch sign-in emails off.
   */
  async update(body: Update): Promise<{ error: string } | null> {
    const resolved = await resolve(body)
    if ("error" in resolved) return resolved
    const { smtp } = resolved

    const transport = connect(smtp)
    try {
      await transport.verify()
    } catch (error) {
      return { error: `The SMTP server said: ${reason(error)}` }
    } finally {
      transport.close()
    }

    const data = {
      host: smtp.host,
      port: smtp.port,
      user: smtp.user,
      pass: smtp.pass ? await seal(smtp.pass) : "",
      from: smtp.from.trim(),
    }
    await prisma.emailSettings.upsert({
      where: { id: ID },
      create: { id: ID, ...data },
      update: data,
    })
    invalidate()
    return null
  },

  /** Sends `email` to `to` through the settings in `body`, without saving them. */
  async sendTest(
    body: Update,
    to: string,
    email: { subject: string; text: string; html: string }
  ): Promise<{ error: string; refused?: boolean } | null> {
    const resolved = await resolve(body)
    if ("error" in resolved) return resolved
    const { smtp } = resolved
    const transport = connect(smtp)
    try {
      await transport.sendMail({ from: sender(smtp), to, ...email })
      return null
    } catch (error) {
      return { error: `The SMTP server said: ${reason(error)}`, refused: true }
    } finally {
      transport.close()
    }
  },

  /** Forgets the settings saved here; the installer's apply again. */
  async reset() {
    await prisma.emailSettings.deleteMany({ where: { id: ID } })
    invalidate()
  },

  reason,
}

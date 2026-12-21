import type { SignInSettings } from "../../../generated/prisma/client"
import { prisma } from "../../../lib/prisma"
import type { SocialProviderId } from "../../../lib/social-providers"
import { SocialProviderService } from "./social-provider.service"

const ID = 1

type Update = {
  appName: string
  password: boolean
  emailCode: boolean
  magicLink: boolean
  enabledProviders: SocialProviderId[]
}

// Every auth request reads the settings, so keep the row in memory until it changes.
// shortcut: per process; with >1 API instance, an update reaches the others only on restart.
let cached: Promise<SignInSettings> | null = null

function load() {
  cached ??= prisma.signInSettings
    .upsert({ where: { id: ID }, create: { id: ID }, update: {} })
    .catch((error) => {
      cached = null // don't keep a failed read
      throw error
    })
  return cached
}

const onAllowlist = (allowlist: string[], email: string) => {
  const address = email.toLowerCase()
  return allowlist.some((entry) =>
    entry.startsWith("@") ? address.endsWith(entry) : address === entry
  )
}

export const SignInSettingsService = {
  async get() {
    const [s, providers] = await Promise.all([
      load(),
      SocialProviderService.list(),
    ])
    return {
      appName: s.appName,
      password: s.password,
      emailCode: s.emailCode,
      magicLink: s.magicLink,
      allowlist: s.allowlist,
      providers,
    }
  },

  /** What the sign-in page needs: the app's name and the methods it can offer now. */
  async public() {
    const [s, social] = await Promise.all([
      load(),
      SocialProviderService.available(),
    ])
    return {
      appName: s.appName,
      password: s.password,
      emailCode: s.emailCode,
      magicLink: s.magicLink,
      social,
      // False on a fresh install: the sign-in page then asks for the owner account first.
      hasOwner: s.ownerId !== null,
    }
  },

  async isOwner(userId: string) {
    return (await load()).ownerId === userId
  },

  /** Makes `userId` the owner unless there already is one; the first account wins. */
  async claimOwner(userId: string) {
    const { count } = await prisma.signInSettings.updateMany({
      where: { id: ID, ownerId: null },
      data: { ownerId: userId },
    })
    if (count > 0) cached = null
  },

  /** `null` when the update would leave no way to sign in. */
  async update({ enabledProviders, ...input }: Update) {
    const configured = (await SocialProviderService.list())
      .filter((p) => p.configured)
      .map((p) => p.id)
    const anySocial = enabledProviders.some((id) => configured.includes(id))
    if (!input.password && !input.emailCode && !input.magicLink && !anySocial)
      return null

    const data = { ...input, appName: input.appName.trim() }
    const row = await prisma.signInSettings.upsert({
      where: { id: ID },
      create: { id: ID, ...data },
      update: data,
    })
    cached = Promise.resolve(row)
    await SocialProviderService.setEnabled(enabledProviders)
    return this.get()
  },

  /** Replaces the allowlist; resolves with it as stored (lowercase, no repeats). */
  async setAllowlist(entries: string[]) {
    const allowlist = [...new Set(entries.map((e) => e.trim().toLowerCase()))]
    const row = await prisma.signInSettings.upsert({
      where: { id: ID },
      create: { id: ID, allowlist },
      update: { allowlist },
    })
    cached = Promise.resolve(row)
    return row.allowlist
  },

  /** Whether `email` may get a new account: the owner on a fresh install, then the allowlist. */
  async canSignUp(email: string) {
    const s = await load()
    return s.ownerId === null || onAllowlist(s.allowlist, email)
  },

  /** Whether `email` may sign in: an existing account, or one it may create. */
  async canSignIn(email: string) {
    if (await this.canSignUp(email)) return true
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true },
    })
    return user !== null
  },
}

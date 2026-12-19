import type { SocialProvider } from "../../../generated/prisma/client"
import { prisma } from "../../../lib/prisma"
import { open, seal } from "../../../lib/secret-box"
import {
  SOCIAL_PROVIDER_IDS,
  type Credentials,
  type SocialProviderId,
} from "../../../lib/social-providers"
import { AUTH_BASE_PATH } from "../../prefix"

// Read on every social sign-in; cached until a write. shortcut: per process, like the settings.
let cached: Promise<Map<string, SocialProvider>> | null = null

function rows() {
  cached ??= prisma.socialProvider
    .findMany()
    .then((list) => new Map(list.map((row) => [row.id, row])))
    .catch((error) => {
      cached = null
      throw error
    })
  return cached
}

const invalidate = () => {
  cached = null
}

/** What admin sees about a provider. The secret itself never leaves the backend. */
function describe(id: SocialProviderId, row?: SocialProvider) {
  return {
    id,
    enabled: row?.enabled ?? false,
    configured: Boolean(row?.clientId && row.clientSecret),
    clientId: row?.clientId ?? null,
    // Register this in the provider's console as the OAuth redirect/callback URL.
    redirectUri: `${process.env.BETTER_AUTH_URL ?? ""}${AUTH_BASE_PATH}/callback/${id}`,
  }
}

export const SocialProviderService = {
  async list() {
    const map = await rows()
    return SOCIAL_PROVIDER_IDS.map((id) => describe(id, map.get(id)))
  },

  async get(id: SocialProviderId) {
    return describe(id, (await rows()).get(id))
  },

  /** Ids that are switched on and have keys, in list order: what the sign-in page offers. */
  async available(): Promise<SocialProviderId[]> {
    return (await this.list())
      .filter((p) => p.enabled && p.configured)
      .map((p) => p.id)
  },

  /** Decrypted keys of every configured provider, to build Better Auth. */
  async credentials() {
    const rowsWithKeys = [...(await rows()).values()].filter(
      (row) => row.clientId && row.clientSecret
    )
    const entries = await Promise.all(
      rowsWithKeys.map(async (row): Promise<[string, Credentials]> => [
        row.id,
        {
          clientId: row.clientId!,
          clientSecret: await open(row.clientSecret!),
        },
      ])
    )
    return Object.fromEntries(entries) as Partial<
      Record<SocialProviderId, Credentials>
    >
  },

  /** Switches on exactly the providers in `enabled`; the rest off. */
  async setEnabled(enabled: SocialProviderId[]) {
    await prisma.$transaction(
      SOCIAL_PROVIDER_IDS.map((id) =>
        prisma.socialProvider.upsert({
          where: { id },
          create: { id, enabled: enabled.includes(id) },
          update: { enabled: enabled.includes(id) },
        })
      )
    )
    invalidate()
  },

  /**
   * Saves admin-entered keys. Without `clientSecret` the stored one is kept; returns `null`
   * when there is none to keep.
   */
  async saveCredentials(
    id: SocialProviderId,
    { clientId, clientSecret }: { clientId: string; clientSecret?: string }
  ) {
    const row = (await rows()).get(id)
    if (!clientSecret && !row?.clientSecret) return null
    const secret = clientSecret ? await seal(clientSecret) : row!.clientSecret
    await prisma.socialProvider.upsert({
      where: { id },
      create: { id, clientId, clientSecret: secret },
      update: { clientId, clientSecret: secret },
    })
    invalidate()
    return this.get(id)
  },

  /** Forgets the provider's keys; it stops being offered. */
  async clearCredentials(id: SocialProviderId) {
    await prisma.socialProvider.upsert({
      where: { id },
      create: { id },
      update: { clientId: null, clientSecret: null },
    })
    invalidate()
    return this.get(id)
  },
}

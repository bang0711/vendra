import { symmetricDecrypt, symmetricEncrypt } from "better-auth/crypto"

// Same secret Better Auth signs sessions with; rotating it makes stored secrets unreadable.
const key = process.env.BETTER_AUTH_SECRET
if (!key) throw new Error("BETTER_AUTH_SECRET must be set (see .env.example)")

/** Encrypts a value for storage, e.g. an OAuth client secret. */
export const seal = (data: string) => symmetricEncrypt({ key, data })

/** Decrypts a value from `seal`. */
export const open = (data: string) => symmetricDecrypt({ key, data })

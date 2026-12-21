import { randomUUID } from "node:crypto"

import { hashPassword } from "better-auth/crypto"

import { Prisma } from "../../../generated/prisma/client"
import { prisma } from "../../../lib/prisma"

const select = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  mustChangePassword: true,
  ownsAdmin: { select: { id: true } },
} as const

type Row = Prisma.UserGetPayload<{ select: typeof select }>

const toAccount = ({ ownsAdmin, ...user }: Row) => ({
  ...user,
  owner: ownsAdmin !== null,
})

export const UserService = {
  /** Everyone with an account, oldest first: the owner, then the people they added. */
  list: async () =>
    (await prisma.user.findMany({ orderBy: { createdAt: "asc" }, select })).map(
      toAccount
    ),

  /**
   * Adds an account with a password the owner chose; the person must change it at their first
   * sign-in. Written directly, not through Better Auth's sign-up, which only lets allowlisted
   * emails in. `null` when the email already has an account.
   */
  async create(input: { name: string; email: string; password: string }) {
    const id = randomUUID()
    try {
      const user = await prisma.user.create({
        data: {
          id,
          name: input.name.trim(),
          // Better Auth stores emails in lower case and looks them up that way.
          email: input.email.trim().toLowerCase(),
          mustChangePassword: true,
          // The same row Better Auth's email+password sign-up makes.
          accounts: {
            create: {
              id: randomUUID(),
              accountId: id,
              providerId: "credential",
              password: await hashPassword(input.password),
            },
          },
        },
        select,
      })
      return toAccount(user)
    } catch (error) {
      // P2002: unique constraint, i.e. the email has an account already.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      )
        return null
      throw error
    }
  },
}

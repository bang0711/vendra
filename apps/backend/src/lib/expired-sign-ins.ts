import { prisma } from "./prisma"

/**
 * Deletes sessions and sign-in codes past their expiry. Better Auth only drops one when it's
 * read again, so the rest would pile up and slow every database copy.
 */
export async function pruneExpiredSignIns(now = new Date()) {
  const [sessions, codes] = await prisma.$transaction([
    prisma.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    prisma.verification.deleteMany({ where: { expiresAt: { lt: now } } }),
  ])
  return { sessions: sessions.count, codes: codes.count }
}

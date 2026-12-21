import { prisma } from "../../../lib/prisma"
import type { AUDIT_AREAS } from "./audit.constant"

export const AuditService = {
  /** One page of events in `area` (all when left out), newest first. */
  async list({
    area,
    page = 1,
    size = 50,
  }: {
    area?: (typeof AUDIT_AREAS)[number]
    page?: number
    size?: number
  }) {
    const where = area ? { action: { startsWith: `${area}.` } } : {}
    const [total, events] = await prisma.$transaction([
      prisma.auditEvent.count({ where }),
      prisma.auditEvent.findMany({
        where,
        orderBy: [{ at: "desc" }, { id: "desc" }],
        skip: (page - 1) * size,
        take: size,
      }),
    ])
    return {
      total,
      page,
      pageSize: size,
      events: events.map((e) => ({
        ...e,
        at: e.at.toISOString(),
        details: e.details as Record<string, unknown> | null,
      })),
    }
  },
}

import { t } from "elysia"

import { AUDIT_AREAS } from "./audit.constant"

const event = t.Object({
  id: t.String(),
  at: t.String(),
  actorId: t.Nullable(t.String()),
  /** The actor's email, or the email a failed sign-in tried. */
  actorEmail: t.Nullable(t.String()),
  action: t.String(),
  target: t.Nullable(t.String()),
  details: t.Nullable(t.Record(t.String(), t.Unknown())),
  ip: t.Nullable(t.String()),
})

export const AuditModel = {
  query: t.Object({
    // A union of literals: Elysia fills a missing optional UnionEnum with its first value.
    area: t.Optional(t.Union(AUDIT_AREAS.map((area) => t.Literal(area)))),
    page: t.Optional(t.Integer({ minimum: 1 })),
    size: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
  }),
  /** One page of events, newest first. */
  list: t.Object({
    total: t.Integer(),
    page: t.Integer(),
    pageSize: t.Integer(),
    events: t.Array(event),
  }),
}

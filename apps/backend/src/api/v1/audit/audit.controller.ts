import { Elysia } from "elysia"

import { authPlugin } from "../../../lib/auth"
import { AuditModel } from "./audit.model"
import { AuditService } from "./audit.service"

export const auditController = new Elysia({ prefix: "/audit", tags: ["Audit"] })
  .use(authPlugin)
  .get("", ({ query }) => AuditService.list(query), {
    owner: true,
    query: AuditModel.query,
    response: AuditModel.list,
    detail: {
      summary:
        "Who did what in the admin, newest first, a page at a time (owner only)",
    },
  })

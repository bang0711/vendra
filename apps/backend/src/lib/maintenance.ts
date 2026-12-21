import { Elysia } from "elysia"

const READS = new Set(["GET", "HEAD", "OPTIONS"])

/** On while Vendra switches to another database: writes made then would stay behind. */
export const maintenance = { on: false }

/**
 * Answers every write with 503 while `maintenance.on`, reads still pass. In onRequest, so a
 * write is turned away before it does anything. The request that turned it on is already past.
 */
export const maintenanceGuard = new Elysia({ name: "maintenance" }).onRequest(
  ({ request, status }) => {
    if (maintenance.on && !READS.has(request.method))
      return status(503, {
        message:
          "Vendra is switching to another database. Try again in a minute.",
      })
  }
)

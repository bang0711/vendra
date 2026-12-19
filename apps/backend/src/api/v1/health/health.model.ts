import { t } from "elysia"

export const HealthModel = {
  status: t.Object({ status: t.Literal("ok") }),
}

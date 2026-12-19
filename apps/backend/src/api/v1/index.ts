import { Elysia } from "elysia"

import { API_V1 } from "../prefix"
import { authController } from "./auth/auth.controller"
import { healthController } from "./health/health.controller"
import { userController } from "./user/user.controller"

/**
 * All v1 services. One folder per service, mounted at /api/v1/<name>:
 *   <name>.controller.ts  routes: `new Elysia({ prefix: "/<name>", tags: [...] })`
 *   <name>.service.ts     database and business logic
 *   <name>.model.ts       request/response schemas (`t.*`)
 *   <name>.constant.ts    fixed values the service shares
 * Add only the files a service needs; the controller is always there.
 */
export const v1 = new Elysia({ prefix: API_V1 })
  .use(authController)
  .use(healthController)
  .use(userController)

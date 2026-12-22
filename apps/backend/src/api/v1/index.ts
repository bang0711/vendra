import { Elysia } from "elysia"

import { API_V1 } from "../prefix"
import { appearanceController } from "./appearance/appearance.controller"
import { auditController } from "./audit/audit.controller"
import { authController } from "./auth/auth.controller"
import { databaseController } from "./database/database.controller"
import { emailSettingsController } from "./email-settings/email-settings.controller"
import { healthController } from "./health/health.controller"
import { jobController } from "./job/job.controller"
import { mediaController } from "./media/media.controller"
import { shopController } from "./shop/shop.controller"
import { signInSettingsController } from "./sign-in-settings/sign-in-settings.controller"
import { storageSettingsController } from "./storage-settings/storage-settings.controller"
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
  .use(appearanceController)
  .use(auditController)
  .use(authController)
  .use(databaseController)
  .use(emailSettingsController)
  .use(healthController)
  .use(jobController)
  .use(mediaController)
  .use(shopController)
  .use(signInSettingsController)
  .use(storageSettingsController)
  .use(userController)

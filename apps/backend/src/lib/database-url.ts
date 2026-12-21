// Imported first by every entry point (src/index.ts, src/scripts/*): a database switch made in
// Admin > Database is saved in STATE_DIR (the backend's own volume, see
// deployment/docker-compose.yml) and wins over DATABASE_URL from the environment. The installer
// moves it into .env the next time it saves settings.
import { readFileSync } from "node:fs"
import { join } from "node:path"

/** Where a switch is saved; null outside a Docker install (no STATE_DIR), where it can't happen. */
export const SWITCH_FILE = process.env.STATE_DIR
  ? join(process.env.STATE_DIR, "database-url")
  : null

if (SWITCH_FILE) {
  try {
    const url = readFileSync(SWITCH_FILE, "utf8").trim()
    if (url) process.env.DATABASE_URL = url
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
  }
}

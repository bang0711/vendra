// Applies prisma/migrations without the Prisma CLI (~250 MB with its engines): in production,
// and on every `bun run dev` start. New migrations are still made with `prisma migrate dev`
// (bun run db:migrate).
// First: a database switched to in Admin > Database replaces DATABASE_URL before anything connects.
import "../lib/database-url"

import { migrate } from "../lib/migrate"

try {
  const count = await migrate(process.env.DATABASE_URL ?? "", (line) =>
    console.log(`[migrate] ${line}`)
  )
  console.log(
    count
      ? `[migrate] ${count} migration(s) applied`
      : "[migrate] database is up to date"
  )
} catch (error) {
  console.error(`[migrate] ${error instanceof Error ? error.message : error}`)
  process.exitCode = 1
}

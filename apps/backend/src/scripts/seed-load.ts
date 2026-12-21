// Fills the database at DATABASE_URL with throwaway rows to try big background jobs on, e.g. a
// database copy of 1,000,000 rows. Dev only:
//   bun run db:seed-load            1,000,000 rows
//   bun run db:seed-load 250000     another amount
//   bun run db:seed-load --remove   takes them all out again
// The rows are inert: one "Load test" user without a password (nobody can sign in as it), its
// sessions, with random tokens nobody holds, and codes for no real sign-in. They expire in 30
// days (the backend's daily cleanup deletes expired ones, so they can't be expired already).
import { SQL } from "bun"

const USER_ID = "load-test-user"
const EMAIL = "load-test@vendra.invalid"
// Verification codes carry it, so --remove finds them.
const PREFIX = "load-test:"
// Rows per INSERT: big enough to be quick, small enough to show progress.
const CHUNK = 100_000
// Share of the rows that are sessions; the rest are verification codes.
const SESSION_SHARE = 0.7

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to fill a production database with test rows.")
  process.exit(1)
}
const url = process.env.DATABASE_URL
if (!url) {
  console.error("DATABASE_URL must be set (see .env.example).")
  process.exit(1)
}

const args = process.argv.slice(2)
const remove = args.includes("--remove")
const rows = Number(args.find((a) => !a.startsWith("--")) ?? 1_000_000)
if (!remove && (!Number.isInteger(rows) || rows < 1 || rows > 50_000_000)) {
  console.error("Give a whole number of rows, from 1 to 50,000,000.")
  process.exit(1)
}

const count = (n: number) => n.toLocaleString("en-US")
const started = Date.now()
const elapsed = () => `${((Date.now() - started) / 1000).toFixed(1)}s`

const sql = new SQL({ url, prepare: false })
try {
  if (remove) {
    // Its sessions go with the user (ON DELETE CASCADE).
    const [{ n: sessions }] =
      await sql`SELECT count(*)::int AS n FROM session WHERE "userId" = ${USER_ID}`
    await sql`DELETE FROM "user" WHERE id = ${USER_ID}`
    const codes =
      await sql`DELETE FROM verification WHERE identifier LIKE ${`${PREFIX}%`}`
    console.log(
      `Removed the load-test user, ${count(sessions)} sessions and ${count(codes.count)} verification codes in ${elapsed()}.`
    )
  } else {
    await sql`
      INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
      VALUES (${USER_ID}, 'Load test', ${EMAIL}, false, now(), now())
      ON CONFLICT (id) DO NOTHING`

    const sessions = Math.round(rows * SESSION_SHARE)
    const plan = [
      { table: "sessions", total: sessions },
      { table: "verification codes", total: rows - sessions },
    ]
    for (const { table, total } of plan)
      for (let done = 0; done < total;) {
        const n = Math.min(CHUNK, total - done)
        if (table === "sessions")
          await sql`
            INSERT INTO session (id, "expiresAt", token, "createdAt", "updatedAt", "userId", "userAgent")
            SELECT 'load-test-' || gen_random_uuid(), now() + interval '30 days',
              gen_random_uuid()::text, now(), now(), ${USER_ID}, 'Vendra load test'
            FROM generate_series(1, ${n}::int)`
        else
          await sql`
            INSERT INTO verification (id, identifier, value, "expiresAt", "createdAt", "updatedAt")
            SELECT 'load-test-' || gen_random_uuid(), ${PREFIX} || i, md5(random()::text),
              now() + interval '30 days', now(), now()
            FROM generate_series(1, ${n}::int) AS i`
        done += n
        console.log(`${count(done)} of ${count(total)} ${table} (${elapsed()})`)
      }
    console.log(
      `Added ${count(rows)} test rows in ${elapsed()}. Take them out with: bun run db:seed-load --remove`
    )
  }
} finally {
  await sql.close()
}

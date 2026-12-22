# Backend (`apps/backend`)

Elysia on Bun, Better Auth, Prisma 7 with Postgres. Entry: `src/index.ts`.

## Folders

```
src/
  api/v1/<service>/    one folder per service, mounted at /api/v1/<service>
    <service>.controller.ts   routes: new Elysia({ prefix: "/<service>" })
    <service>.service.ts      database and business logic
    <service>.model.ts        request/response schemas (t.*)
    <service>.constant.ts     fixed values the service shares
  lib/                 shared code: auth, prisma, mailer, jobs, migrations, encryption, audit
  lib/emails/          email templates
  lib/storage/         where uploaded files go: disk, S3, Azure Blob, Uploadcare
  scripts/             migrate, create-owner, seed-load
  generated/prisma/    the Prisma client (generated, not edited)
prisma/schema/         the schema, one file per area
prisma/migrations/     SQL migrations
```

A service only has the files it needs; register its controller in `src/api/v1/index.ts`, then add
its calls to `packages/api/src/index.ts`.

Services: `appearance`, `auth`, `user`, `shop`, `health`, `sign-in-settings`, `email-settings`,
`storage-settings`, `media`, `database`, `job`, `audit`.

## Auth and access

- Better Auth (`lib/auth.ts`), with email + password, email codes (OTP), magic links, and
  Google, GitHub, Microsoft, Facebook and Discord.
- The **owner** is the first account created on a fresh install. After that, nobody signs up
  freely: someone gets an account by signing in while their email or domain is on the allowlist
  (Admin > Team), or when the owner adds them (Admin > Team, with a password they must change
  at first sign-in).
- Route guards (`authPlugin` macros): `signedIn` (any session), `auth` (also 403 until a password
  set by the owner is changed), `owner` (also 403 unless the user owns the admin). Settings
  routes are `owner`.
- Sign-in methods, the app name, the allowlist and provider keys are stored in the database
  (`sign-in-settings`). The allowlist has its own route (`PUT /sign-in-settings/allowlist`), since
  Admin > Team saves it apart from the rest. Saving provider keys rebuilds the Better Auth instance (`reloadAuth`), so
  use `auth.x` at call time, never a cached copy.
- Rate limits and the sign-in email cooldown live in process memory: fine for one API instance.

## Settings stored in the database

- **Secrets** (provider client secrets, the SMTP password, a job's saved input) are sealed with
  `lib/secret-box.ts`: XChaCha20-Poly1305 keyed from `BETTER_AUTH_SECRET`. Changing that secret
  makes them unreadable. API responses never return them; they say only whether one is set.
- **Email** (`email-settings`): SMTP saved in Admin > Email, else the installer's `SMTP_*`
  environment variables, else off. Saving verifies the login first. `POST /email-settings/test`
  sends with the settings in the request, unsaved. `lib/mailer.ts` always asks the service for
  the current transport.
- **Storage** (`storage-settings`, one row): where uploaded files go, saved in Admin > Storage,
  else the installer's choice in `STORAGE_KIND`, `STORAGE_PRESET`, `STORAGE_ENDPOINT`,
  `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY` and `STORAGE_SECRET_KEY`. Without
  `STORAGE_KIND`: the built-in RustFS when `RUSTFS_ENDPOINT` is set (with `RUSTFS_ACCESS_KEY` and
  `RUSTFS_SECRET_KEY`), else the folder `MEDIA_DIR` (default `.media` in `apps/backend`).
  Connecting and the test-file check live in `lib/storage/connect.ts`; `vendra check-storage`
  (`src/scripts/check-storage.ts`) runs that check on the `STORAGE_*` values for the installer. Kinds, in `lib/storage/`: `disk`, `rustfs`, `s3` (Amazon S3, Google Cloud
  Storage through its HMAC keys, R2, B2, Spaces, Wasabi, MinIO: Bun's own S3 client), `azure`
  (Azure Blob REST API, Shared Key) and `uploadcare` (its upload and REST APIs). None needs an
  SDK. Saving and `POST /storage-settings/test` save, read back and delete a test file first.
  The backend creates the RustFS bucket (`vendra`) itself; other buckets and containers must
  exist. A changed address or key needs the secret again, as with email.
- **Appearance** (`appearance`, one row): the owner's theme color (`#rrggbb`, the admin builds the theme from it) and logo (PNG,
  JPEG, WebP or SVG, 512 KB at most, its type read from its first bytes), stored in the database.
  `GET /appearance` is public (the sign-in page needs it) and gives the logo's path with a
  version, so `GET /appearance/logo` can be cached for a year; it's sent with a CSP that keeps an
  SVG from running scripts. `GET /user/me` says whether the user is the owner.

## Uploaded files (`media`)

`POST /media` (owner) takes an image up to 10 MB: PNG, JPEG, WebP, GIF, AVIF or SVG, its type read
from its first bytes (`lib/image-type.ts`). It goes to the current storage, and a `media` row
keeps its storage kind and key there. `GET /media/:id` is public and streams the file through
the API, so buckets stay private; it's cached for a year (a file never changes under its ID) and
sent with a CSP that keeps an SVG from running scripts. Uploadcare files redirect to its CDN.
`DELETE /media/:id` (owner) deletes the file and its row.

Changing the storage doesn't move files: older ones are still read from this server's disk or
RustFS, but not from a cloud provider that's no longer the current one.

## Audit log (`lib/audit.ts`)

Stored in the `audit_event` table, shown in Admin > Audit log (`GET /api/v1/audit`, owner only,
paged, filtered by area: `auth`, `user`, `settings`, `database`, `job`, `media`, `api`).

- An event is who (id and email, no foreign key so it outlives the account), the action
  (`area.what`, e.g. `user.added`), a target and details for people (never a secret), the IP and
  the time. Writing one never throws: a failure is logged and the action still stands.
- Routes record their own events: `.use(auditPlugin)` gives handlers
  `audit(user, action, target?, details?)`, which adds the caller's IP. Use it in every route
  that changes something, with what changed in `details`.
- Sign-ins come from Better Auth's hooks in `lib/auth.ts`: signed in (with the method), sign-in
  failed (with the email tried), owner created, password changed, signed out.
- The safety net (`auditWrites`, mounted in `src/index.ts`): a write (POST, PUT, PATCH, DELETE)
  that succeeded for a signed-in user and recorded no event of its own is recorded as `api.write`
  with its method and path, so a new route can't change things unseen.
- Events are kept for a year (`AUDIT_RETENTION_DAYS`, 365): `pruneAuditLog()` deletes older
  ones at start and once a day (`daily()` in `lib/daily.ts`, started in `src/index.ts`). Nothing
  else deletes them.
- Admin labels each action in `apps/admin/config/audit-actions.ts`: add a label there with a new
  action.

## Database and migrations

- Change `prisma/schema/*.prisma`, then `bun run db:migrate` creates the migration. Postgres
  can't use a new enum value in the transaction that added it: put that use in a second
  migration.
- Migrations are applied by Vendra's own runner (`lib/migrate.ts`, run by
  `src/scripts/migrate.ts` and on every start), not the Prisma CLI. It keeps Prisma's
  `_prisma_migrations` bookkeeping and advisory lock, runs each migration with its record in one
  transaction, and works through transaction poolers (Supabase on port 6543, PgBouncer): no
  prepared statements.
- `strayObjects()` finds tables and types that unrecorded migrations would create but that exist
  already (a setup that stopped part way); the database check refuses such a database.
- Database connections to owner-entered URLs use Bun's SQL client (`connect()` in
  `lib/copy-database.ts`) with `prepare: false` and a 10 s timeout; Prisma-only URL options are
  stripped.

## Background jobs (`lib/jobs.ts`)

Built into the backend, stored in the `job` and `job_log` tables, shown in Admin > Jobs.

- `defineJob(kind, work)` registers what a kind does and returns the function that starts one.
  `work(input, { report, log, signal })`: `report` saves progress (at most once a second), `log`
  adds a line to the job's log (each step, never each row, never a secret), `signal` aborts on
  cancel (throw `JobCancelled`).
- States: `queued`, `running`, `done`, `failed`, `cancelled`. Each kind runs one job at a time per
  backend process; the rest wait in an in-memory queue.
- The input is saved sealed, so a failed or cancelled job can run again (`retryJob`,
  `retryFailed`): same row, `attempts` + 1, back to `queued`. A succeeded job's input is deleted, unless its kind is
  defined with `keepInput` for a step after it (the database copy keeps its URL for the switch).
- A running job writes a heartbeat every 5 s. The monitor (at start, then every 30 s) fails
  queued or running jobs of a backend that stopped (quiet for over 60 s), and stops a job of this
  process that has reported and logged nothing for 10 minutes.
- Cancelling works only on the backend process that holds the job.

Routes (`/api/v1/job`, owner only): list with counts per state and paging, one job with its last
500 log lines, cancel, rerun, rerun all failed.

## Database copy (Admin > Database)

`database-copy` jobs (`lib/copy-database.ts`, `api/v1/database`) copy the shop into another
Postgres, which Vendra can then switch to.

- Starting one needs the owner's password again: the copy holds every account's password hash.
- The target is checked first and again when the job runs: reachable, not the database in use, no
  shop in it (any `user` rows), no leftovers of an unfinished setup.
- The copy migrates the target, then reads a consistent snapshot of the source (repeatable read)
  and streams each table with `COPY ... TO STDOUT` piped into `COPY ... FROM STDIN`, in text
  format (portable across Postgres versions), all in one transaction on the target. The target's
  secondary indexes and foreign keys are dropped for the load and rebuilt once at the end, in the
  same transaction. Before committing, each table's row count and an md5 digest must match the
  source; otherwise nothing is kept.
- Speed: 1,000,000 rows copied and checked in about 11 s locally (about 3x faster than batched
  INSERTs), with flat memory. Against a remote database, COPY also avoids a round trip per batch.
- `job` and `job_log` aren't copied.

## Switching to the copy

`POST /database/switch` (owner, needs the password again) moves Vendra onto the database holding
the last finished copy, without the Docker socket. The URL comes from the copy's saved input
(`addressSaved`); only a copy that didn't keep it asks for it, and it must name the same database.
After the switch, and when a new copy starts, the saved URLs are deleted.

1. Writes are turned away with 503 (`lib/maintenance.ts`) so nothing changes behind the switch.
2. `catchUpCopy()` migrates the copy, compares every table with the original by digest, and copies
   again the tables that changed since the copy (and the tables that refer to them), from one
   snapshot, in one transaction. The `database.switched` audit event goes in with it.
3. The URL is saved in `$STATE_DIR/database-url` (the backend's own `backend-state` volume), and
   the backend exits; Docker restarts it (`restart: unless-stopped`).
4. Every entry point imports `lib/database-url.ts` first, which puts that URL in `DATABASE_URL`
   before anything connects.

Sessions are copied, so everyone stays signed in. Job history stays in the old database, which is
left as it was. Without `STATE_DIR` (development) `canSwitch` is false and the route answers 409:
set `DATABASE_URL` by hand. The installer moves a saved switch into `.env` the next time it saves
settings ([installer.md](installer.md)).

## Scripts

| Command (in `apps/backend`)          | Does                                                              |
| ------------------------------------ | ----------------------------------------------------------------- |
| `bun run dev`                        | Migrates, then runs the API with reload                           |
| `bun run db:migrate`                 | Creates a migration from schema changes (Prisma)                  |
| `bun src/scripts/migrate.ts`         | Applies pending migrations (Vendra's runner)                      |
| `bun run db:studio`                  | Prisma Studio                                                     |
| `bun run db:seed-load [rows]`        | Dev only: adds inert test rows (default 1,000,000) for load tests |
| `bun run db:seed-load --remove`      | Takes those rows out again                                        |
| `vendra create-owner` (in the image) | Creates the owner from `{"email","password"}` on stdin            |

The seed rows are one "Load test" user without a password, its sessions (70%, with random tokens
nobody holds) and verification codes for no real sign-in (30%). They expire in 30 days, then the
daily cleanup deletes them. The script refuses to run with `NODE_ENV=production`.

## Cleanup

`src/index.ts` runs two cleanups at start and once a day (`daily()` in `lib/daily.ts`; a failure
is logged and retried the next day):

- `pruneAuditLog()`: audit events older than a year.
- `pruneExpiredSignIns()` (`lib/expired-sign-ins.ts`): expired sessions and verification codes.
  Better Auth drops one only when it's read again, so the rest would pile up and slow every
  database copy.

## Build

`bun run build` bundles the API and its scripts (`migrate`, `create-owner`) into `dist/`,
minified, with the code they share split into chunks so the scripts don't each carry a copy.

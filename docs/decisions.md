# Decisions

Choices that shape the code, with their reasons. Edit an entry when the decision changes; don't
keep the old one around.

## Settings: what the admin changes, and what the installer changes

Email (SMTP) is set in Admin > Email and stored in the database. Addresses are changed by
re-running `install.sh`, which opens the installer's Change settings page. The database can be
changed there too, or from Admin > Database (below).

**Why:** changing addresses or the database means rewriting the compose file and restarting
containers, which needs the Docker socket. Only the short-lived installer gets it; giving it to the
long-running admin or API would hand control of the host to anyone who breaks into them.

## Moving the database: copy and switch from the admin, without Docker access

Admin > Database copies the shop into the new database as a background job while Vendra keeps
running, then switches: the backend saves the new URL in its own volume and exits, and Docker's
restart policy brings it back on the new database.

**Why:** owners asked to finish a move in one place. Restarting itself needs no Docker socket, and
the backend gets no write access to the install folder (`.env`, the compose file), which would let
a break-in reach the host the next time the installer runs. Streaming from a snapshot into one
transaction, checked by digests, means a copy either matches the original or leaves nothing; at
the switch, writes are turned away while what changed since the copy is copied again, so nothing
is lost.

## Background jobs are built in

Jobs run inside the backend, stored in Postgres (`lib/jobs.ts`), not in a hosted or separate job
service.

**Why:** the database copy has to hold one transaction open from start to end, which step-based
job services can't do, and self-hosters shouldn't need another service to run. Limit: one backend
process. With several, each runs its own queue, and a job can only be cancelled on the process
that holds it.

## A job keeps its input, sealed, until it's no longer needed

A job's input is kept until it succeeds; a database copy's, until the switch or the next copy.

**Why:** a rerun needs what the job was started with, and for a database copy that includes the
database password; the switch needs that URL too, so the owner doesn't type it twice. It's
encrypted with `BETTER_AUTH_SECRET`. A rerun or a switch doesn't take a URL from the request: it
can only use a database the owner already chose. The old database is left behind after a switch,
so the URL is deleted from it first.

## Copying the database needs the owner's password

**Why:** the copy holds every account's password hash. A stolen session alone mustn't be enough
to send it somewhere.

## Admin > Sign-in configures the admin's own sign-in

The sign-in settings apply to the admin. Customer sign-in on the storefront isn't built yet; it
will get its own settings.

## Admin > Team holds the accounts and the allowlist

The admin's people page is Team (`/admin/team`), not Users, and the allowlist lives there, not on
Admin > Sign-in. Each change to the allowlist saves at once.

**Why:** who can get an account is part of managing the team, and "users" is kept for the
people who use the shop's apps, which get their own page later.

## Admin > Appearance: the mode is each person's, the theme and logo are the owner's

Each person picks light, dark or the device's mode, and the sidebar's layout, kept in their
browser. The owner sets one theme and logo for everyone, stored in the database (the logo too: no
file storage yet). A theme is a whole palette, not only an accent: an accent alone changed so
little that saving one looked like nothing happened. It's stored as one color and the palette is
built from it, so any color makes a theme and the backend needs no list of presets.

**Why:** light or dark is a personal preference; the theme and logo are the shop's identity, so
one person sets them for all. Keeping the logo in the database means it moves with a database copy
and needs no volume.

## The storefront's tab icon waits for shop settings

The storefront uses Vendra's icon until there's a shop settings model to hold a shop's own logo
and icon.

## One image for every service

**Why:** one thing to build, pull and version. Each service still runs in its own container from
it, so one crashing doesn't take down the others.

## The image runs on Alpine, without sharp

The final image is `oven/bun` on Alpine, and the Next builds ship without `sharp`. With a
minified backend, that took the image from 623 to 414 MB unpacked, and from 165 to 110 MB to
download.

**Why:** everything the image runs is Bun code or a static binary (Caddy, the Docker CLI), so
nothing needs glibc. The only `next/image` use is SVG logos, which Next never resizes. A feature
that needs resized photos brings `sharp` back (and checks it works on Alpine).

## Expired sessions and sign-in codes are deleted daily

**Why:** Better Auth deletes one only when it's read again, so the rest pile up, and every row
makes a database copy slower.

## The audit log: each route records its own event, a safety net catches the rest

**Why:** only the route knows what an action means (which user was added, which settings
changed); a middleware alone sees a method and a path. The safety net (`api.write`) makes sure a
new route that forgets still leaves a trace.

## The audit log keeps a year

Events older than 365 days are deleted daily; nothing else deletes them.

**Why:** a year covers the questions an audit log answers (who changed this, who signed in last
spring) while keeping the table from growing without end. It's a constant, not a setting, until
someone needs another length.

## Uploaded files: any provider, from the installer or the admin

The installer and Admin > Storage offer the same providers, from one shared list. On the server:
RustFS (S3-compatible, Apache 2.0, pinned to one version; the default), a plain folder, or the
owner's own S3 server. In the cloud: Amazon S3, Google Cloud Storage, Azure Blob, R2, B2, Spaces,
Wasabi, Uploadcare or any S3-compatible storage. The installer's choice sits in `.env`; one saved
in the admin wins over it.
Every provider is reached with Bun's S3 client or plain REST calls, no SDK. Files are streamed
through the API, so buckets stay private and image URLs don't change with the provider. Changing
the provider doesn't move existing files.

**Why:** S3 is the common interface, and RustFS gives it on one server with no account; MinIO's
open edition is no longer maintained. No SDKs keeps the image small. A copy job can move old files
once shops have many.

# Installer (`apps/onboarding`)

The install wizard, shipped in the same image as the rest. The user-facing guide is
[apps/onboarding/README.md](../apps/onboarding/README.md); this covers how it works.

## Install mode

`install.sh` runs the image as the installer on `127.0.0.1:20080`, with the Docker socket and the
`vendra` volume mounted at `/install`. The wizard asks for:

1. Addresses of the admin and the storefront (or the admin alone).
2. The database: the bundled Postgres or an external URL (tested before installing).
3. Email: SMTP, a test inbox (Mailpit) or off.
4. The owner account.

It then writes `docker-compose.yml` and `.env` into `/install` (`lib/install-files.ts`), starts
the services, creates the owner (`vendra create-owner`), marks the install with `INSTALLED_AT`,
and stops; `--rm` removes it. It's bound to localhost because until the owner exists, whoever
opens it could claim the shop.

In development it installs into `.vendra-dev/` (`bun run install:reset` removes it).

## Change settings mode

Running `install.sh` again on an installed server opens the **Change settings** page instead of
the wizard (`app/settings-actions.ts`). It changes what the admin can't, because the admin and the
API have no Docker access:

- **Addresses.** Rewrites the compose file and `.env`, then restarts the services.
- **Database.** Switches Vendra to another Postgres. What happens to the data
  (`config/data-modes.ts`):
  - `copy`: stops Vendra, copies with `pg_dump` and `pg_restore --single-transaction` (from the
    `tools` profile's Postgres image), then switches; the old database keeps its copy.
  - `empty`: switches to an empty database and creates a new owner.
  - `keep`: switches to a database that already holds a Vendra shop.
  - A failed step rolls the settings back.

Email isn't changed here: it moved to Admin > Email. Admin > Database can also copy the shop while
Vendra keeps running and switch to it ([backend.md](backend.md)); that switch is saved in the
backend's `backend-state` volume, not `.env`. The Change settings page reads it
(`lib/switched-database.ts`, through a throwaway backend container) and shows it as the current
database; saving settings writes it into `.env` and deletes it, so `.env` is the one source again.

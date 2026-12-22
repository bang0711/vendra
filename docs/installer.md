# Installer (`apps/onboarding`)

The install wizard, shipped in the same image as the rest. The user-facing guide is
[apps/onboarding/README.md](../apps/onboarding/README.md); this covers how it works.

## Install mode

`install.sh` runs the image as the installer on `127.0.0.1:20080`, with the Docker socket and the
`vendra` volume mounted at `/install`. The wizard asks for:

1. Addresses of the admin and the storefront (or the admin alone).
2. The database: the bundled Postgres or an external URL (tested before installing).
3. Storage for uploaded files, from the provider list shared with Admin > Storage
   (`packages/ui/src/lib/storage-providers.ts`). On this server: RustFS (the default: the `rustfs`
   profile, its address and generated keys in `RUSTFS_*`), a folder in the backend's `media`
   volume, or the owner's own S3 server (reached as `host.docker.internal`). In the cloud: Amazon
   S3, Google Cloud Storage, Azure Blob, Cloudflare R2, Backblaze B2, DigitalOcean Spaces, Wasabi,
   Uploadcare or any S3-compatible storage. The choice goes into `STORAGE_*` (`storageEnv` in
   `lib/validate.ts`). Test connection runs `vendra check-storage` in a throwaway container with
   those values, the backend's own save, read and delete of a test file.
4. Email: SMTP, a test inbox (Mailpit) or off.
5. The owner account.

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
- **Storage.** The same providers as the wizard. An empty secret keeps the saved one for the
  same provider. RustFS keys are kept, so switching back finds the files again; turning RustFS
  off stops its container. A choice saved in Admin > Storage wins over this one.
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

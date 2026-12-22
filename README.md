<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/vendra-horizontal-reversed.svg">
    <img src="brand/logo/vendra-horizontal-color.svg" alt="Vendra" height="56">
  </picture>
</p>

<p align="center">
  <b>Self-hosted commerce: your shop, on your own server.</b><br>
  One command installs the storefront, the admin and the API, with HTTPS.
</p>

---

> **Early development.** The install, the admin's sign-in and the deployment work today. Products,
> orders, customers and the storefront's pages are next. Expect breaking changes until 1.0.

## What it does

- **One-command install.** A web wizard asks for your addresses, database and email, then
  starts every service and gets HTTPS certificates. It removes itself when it's done.
- **An admin for the shop owner.** The first account becomes the owner and decides who else
  gets in.
- **Sign-in you configure from the admin.** Choose any mix of password, email code, magic link,
  and Google, GitHub, Microsoft, Facebook or Discord. Sign-ups are open to anyone, or limited
  to an allowlist of emails and domains.
- **Your choice of setup.** Use the built-in PostgreSQL or your own. Run the admin alone or with
  the storefront. Send email over any SMTP provider, or catch it in a test inbox while you try
  things out.
- **Simple to run.** One Docker image covers every service, and each service runs in its own
  container. One crashing doesn't take down the others, and it restarts by itself. Database
  migrations run on every start.

## Install

On a Linux server with [Docker](https://docs.docker.com/engine/install/):

```sh
curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/install.sh | sh
```

Then open http://localhost:20080. The installer runs in the background, so you can close the
terminal, and it stops by itself once Vendra is installed. For safety, it's reachable from the
server itself only. On a remote server, connect from your own computer first:

```sh
ssh -L 20080:localhost:20080 you@your-server
```

The wizard asks for:

1. **Addresses**: where the admin and the storefront live, like `https://admin.example.com`
   and `https://example.com`. Point their DNS at the server first. `https://` addresses get a
   certificate automatically, so ports 80 and 443 must be open.
2. **Database**: Vendra's own PostgreSQL, or yours by its URL. Test connection checks the URL
   before you install.
3. **Storage**: where uploaded files (product images) go. On the server: RustFS
   (S3-compatible, the default), a plain folder, or your own S3 server. In the cloud: Amazon S3,
   Google Cloud Storage, Azure Blob, Cloudflare R2, Backblaze B2, DigitalOcean Spaces, Wasabi,
   Uploadcare or any S3-compatible storage. Test connection checks the keys before you install.
4. **Email**: your SMTP provider, a test inbox, or off.
5. **Owner account**: the email and password you sign in with.

Every answer stays editable afterwards: email in the admin (Admin > Email); file storage in the
admin too (Admin > Storage, the same providers) or with the installer; the database in the
admin too (Admin > Database copies the shop into another PostgreSQL, then switches to it and
restarts), or with the installer; and the addresses by running the install command again, which
opens a Change settings page. See
the [installer's README](apps/onboarding/README.md) for the settings in `.env`, upgrades and the
manual `docker run` command.

### Uninstall

```sh
curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/uninstall.sh | sh
```

It lists what it will remove and asks you to type `uninstall` first. Everything goes: the
containers, the images, and all the data (the database, the settings, the certificates). An
external database is left alone. To keep the data for a later install, add `-s -- --keep-data`
after `sh`.

## Develop

You need [Bun](https://bun.sh) 1.4.5, Node.js 20.9 or later, and Docker.

```sh
git clone https://github.com/bang0711/vendra.git
cd vendra
bun run dev
```

`bun run dev` sets up whatever is missing: it installs dependencies, creates the env files
from their `.env.example`, starts PostgreSQL, Mailpit and RustFS (file storage) in Docker, and
applies the database migrations. Then it starts every app and opens a dashboard of their logs.

| App        | Address                                                 |
| ---------- | ------------------------------------------------------- |
| Storefront | http://localhost:3000                                   |
| Admin      | http://localhost:3001 (the first sign-up is owner)      |
| API        | http://localhost:3002 (API reference at `/api/v1/docs`) |
| Installer  | http://localhost:3003                                   |
| Dev inbox  | http://localhost:8025 (every email the API sends)       |
| Database   | http://localhost:5555 (Prisma Studio)                   |

Other scripts:

| Script                                    | Does                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| `bun run down`                            | Stops everything `bun run dev` started.                                  |
| `bun run typecheck` / `lint` / `format`   | Checks and formats every package.                                        |
| `cd apps/backend && bun run db:migrate`   | Creates a migration after a change to the Prisma schema.                 |
| `cd apps/backend && bun run db:seed-load` | Adds 1,000,000 throwaway rows for load tests; `--remove` takes them out. |
| `bun run install:reset`                   | Removes the test install the dev installer made.                         |
| `bun run docker:build`                    | Builds the Docker image locally.                                         |
| `bun run docker:release -- <namespace>`   | Builds and pushes the image to Docker Hub.                               |

## How it's built

```
apps/
  storefront/   the shop customers visit        Next.js
  admin/        the owner's admin               Next.js
  backend/      the API, auth and database      Elysia, Better Auth, Prisma, PostgreSQL
  onboarding/   the install wizard              Next.js
packages/
  ui/           shared components               shadcn/ui, ReUI, Tailwind CSS
  api/          typed API client                Eden Treaty
deployment/     production compose file, Caddyfile and the image's entrypoint
Dockerfile      the single vendra image
install.sh      the one-command install
```

In production, [Caddy](https://caddyserver.com) serves both addresses and gets their
certificates. It sends `/api` to the backend and everything else to the admin or the
storefront, so the browser only ever talks to one origin per site.

How it all works, for contributors: [docs/](docs/README.md).

## Brand

The logo files and their usage rules are in [brand/](brand/GUIDELINES.md).

## License

[MIT](LICENSE)

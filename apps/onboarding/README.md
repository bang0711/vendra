# Vendra installer

The image people run to install Vendra (`<namespace>/vendra` on Docker Hub). A one-time setup
wizard, like Appwrite's: it asks for the addresses, email settings and the owner account, writes
`docker-compose.yml` and `.env` into the install volume, starts every service, creates the owner,
then stops and removes itself.

## Install

On the server, with Docker installed:

```sh
curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/install.sh | sh
```

It pulls the latest release and starts the installer at http://localhost:20080, reachable from
this server only: until the owner account exists, whoever opens it could claim the shop. On a
remote server, open it through SSH from your own computer:
`ssh -L 20080:localhost:20080 you@server`. `VENDRA_VERSION=0.2.0` (before `sh`) installs a given
release.

The script ([install.sh](../../install.sh) at the repo root) only runs this, which also works by
hand:

```sh
docker run -it --rm -p 127.0.0.1:20080:20080 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v vendra:/install \
  <namespace>/vendra
```

- `-v /var/run/docker.sock:...`: lets the installer start Vendra's containers. It controls
  Docker on the host, so it exits as soon as the install is done (`--rm` then removes it).
- `-v vendra:/install`: a Docker volume that keeps the install's `.env` (with its secrets) and
  `docker-compose.yml`. To keep them in a folder you can edit instead, use
  `-v "$PWD/vendra:/install"`.
- Addresses: point each domain's DNS at the server first; `https://` addresses then get a
  certificate automatically (ports 80 and 443 must be open). For a local try,
  `http://admin.localhost` and `http://shop.localhost` work in the browser as they are.
- Optional, each with a default: the storefront (on), an external PostgreSQL instead of the
  install's own (off), where uploaded files go (RustFS on the server; or a folder, your own S3
  server, or a cloud provider, with a connection test), and email by SMTP, a test
  inbox (Mailpit, its page on the server only) or off. Afterwards they are plain `.env` settings:
  `COMPOSE_PROFILES`, `DATABASE_URL`, `STORAGE_*`, `RUSTFS_*`, `SMTP_*` (see
  `deployment/.env.example`).
- Each installer installs its own release: `<namespace>/vendra:0.2.0` runs the `0.2.0` image.

## After the install

The containers restart on their own (also after a reboot). With a folder mount, the folder is a
normal Compose project: change `.env`, then `docker compose up -d` there. Keep
`POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET` and `RUSTFS_*` (files in RustFS need its keys).

## Release

From your machine, after `docker login`:

```sh
bun run docker:release -- <namespace>          # version from the root package.json
bun run docker:release -- <namespace> 0.2.0    # or a version of your choice
```

It builds the one `<namespace>/vendra` image and pushes it as `:<version>` and `:latest` to
Docker Hub (`scripts/docker-images.sh`), and points `install.sh` at it: commit and push that
change after the first release, since the install command fetches `install.sh` from GitHub.
Every service runs from that image: the installer by default, and `backend`, `admin`, `storefront` and `caddy` as its commands
(`deployment/vendra.sh`). New repositories are public unless your account's default says
otherwise. `bun run docker:build` builds the same image locally only, as `vendra/vendra`.

## Develop it

`bun run dev` at the repo root starts the installer with everything else, on
http://localhost:3003. Under `next dev` it needs no setup:

- It installs into `.vendra-dev/` at the repo root (git-ignored); the addresses default to
  `http://admin.localhost:8080` and `http://shop.localhost:8080`.
- Install builds the image from the current code (a `docker-compose.override.yml` in that
  folder), so the test install always runs what you just changed. The first build takes a few
  minutes.
- It doesn't exit after installing. `bun run install:reset` at the repo root removes the test
  install, its containers and its data, so you can run the wizard again.
- Inspect it with `docker compose ps` / `docker compose logs -f backend` inside `.vendra-dev`.

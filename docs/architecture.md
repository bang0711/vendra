# Architecture

Vendra is a self-hosted shop: a storefront, an admin for the owner, and an API, installed on one
server with one command. It's a Bun + Turborepo monorepo.

## Apps and packages

| Path              | What                                                        | Stack                                          | Dev port |
| ----------------- | ----------------------------------------------------------- | ---------------------------------------------- | -------- |
| `apps/storefront` | The shop customers visit                                    | Next.js 16                                     | 3000     |
| `apps/admin`      | The owner's admin                                           | Next.js 16                                     | 3001     |
| `apps/backend`    | API, auth, database                                         | Elysia on Bun, Better Auth, Prisma 7, Postgres | 3002     |
| `apps/onboarding` | The install wizard                                          | Next.js 16                                     | 3003     |
| `packages/ui`     | Shared components                                           | shadcn/ui (Base UI), ReUI, Tailwind CSS v4     |          |
| `packages/api`    | Typed API client                                            | Eden Treaty, typed from the backend's routes   |          |
| `deployment/`     | Production compose file, Caddyfiles, the image's entrypoint |                                                |          |
| `brand/`          | Logos and their rules                                       |                                                |          |

The storefront is a placeholder so far. Products, orders and customers in the admin are
placeholder pages too.

## How the parts talk

- The API lives under `/api/v1`. Its reference (Scalar) is at `/api/v1/docs`, with Vendra's icon
  in the tab (`apps/backend/src/lib/brand-icon.ts`).
- Frontends call it through `packages/api` (`createApi`), which types every request and response
  from the backend's routes: a changed route breaks the frontend's typecheck, not production.
  Calls resolve to `{ data, error, status }` and don't throw.
- Server components forward the browser's cookie to the API (`apps/admin/lib/api.ts`); in the
  browser the session cookie goes along by itself.
- Sign-in, sign-up and sign-out go through Better Auth's own client, not `packages/api`.
- In production, Caddy serves both addresses (admin and storefront), gets their HTTPS
  certificates, and sends `/api` to the backend and everything else to the app. Each site is one
  origin for the browser. Caddy compresses every reply (zstd or gzip), so the Next apps don't
  (`compress: false`), and passes pages on as they stream.

## Local development

`bun run dev` runs `scripts/dev-setup.sh` (installs dependencies, creates `.env` files from
`.env.example`), then [dekit](https://dekit.run) starts the tasks in `dekit.yaml`:

| Task         | What                                              | Address               |
| ------------ | ------------------------------------------------- | --------------------- |
| `db`         | Postgres 17 in Docker (`docker-compose.yml`)      | localhost:5432        |
| `mail`       | Mailpit: catches every email the API sends        | http://localhost:8025 |
| `storage`    | RustFS: S3-compatible storage for uploads         | http://localhost:9000 |
| `backend`    | Applies migrations, then runs the API with reload | http://localhost:3002 |
| `studio`     | Prisma Studio                                     | http://localhost:5555 |
| `admin`      | The admin                                         | http://localhost:3001 |
| `storefront` | The storefront                                    | http://localhost:3000 |
| `onboarding` | The installer, installing into `.vendra-dev/`     | http://localhost:3003 |

Uploads go to RustFS through `RUSTFS_*` in `apps/backend/.env` (dev keys from its
`.env.example`); the backend creates the `vendra` bucket. Without `RUSTFS_ENDPOINT` they go to
`apps/backend/.media`. `bun run docker:clean` stops everything and removes the Docker volumes and
images, `.media` included.

`bun run down` stops them. Other root scripts: `typecheck`, `lint`, `lint:fix`, `format`,
`install:reset` (removes the dev installer's test install), `docker:build`, `docker:release`,
`version:check`.

The backend only migrates when it starts: after adding a migration while it runs, apply it with
`cd apps/backend && bun src/scripts/migrate.ts`.

## Checks

`bun run typecheck` and `bun run lint` cover every package. Prettier sorts imports
(`@ianvs/prettier-plugin-sort-imports`); ESLint enforces blank lines between JSX siblings. There
is no automated test suite yet.

## Production

- One Docker image, `bangdeptrai/vendra` (the `Dockerfile`), holds every service. Each service runs
  in its own container from that image (`deployment/docker-compose.yml`); `deployment/vendra.sh`
  picks which one. Containers restart by themselves; migrations run on every backend start.
- The image runs on Alpine; the apps build in Debian stages. The Next apps don't resize images
  (`images.unoptimized`), so the Dockerfile deletes `sharp` from their builds.
- Compose profiles switch optional parts on: the storefront, the bundled Postgres, RustFS
  (S3-compatible storage for uploaded files, `rustfs/rustfs`), Mailpit, `tools` (a Postgres
  client image the installer uses for database moves).
- The backend has its own volume, `backend-state` at `/state` (`STATE_DIR`): Admin > Database
  saves a database switch there, then the backend restarts itself on it. Uploaded files go to
  RustFS (its `rustfs-data` volume) or, without it, the backend's `media` volume at `/media`;
  Admin > Storage can send them to a cloud provider instead.
- `install.sh` starts the installer (see [installer.md](installer.md)); `uninstall.sh` removes an
  install.

## Releases

`.github/workflows/release.yml`: every push to `main` runs `scripts/check-version.ts` on the root
`package.json` version. A version higher than the last release builds and pushes the image (and
`:latest`, unless it's a prerelease) and creates the GitHub release `v<version>`. The same version
again releases nothing. It needs the `DOCKERHUB_USERNAME` variable and the `DOCKERHUB_TOKEN`
secret.

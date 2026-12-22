# Vendra: one image for every part, like Appwrite's. The command picks the role:
#   (none) / install   the setup wizard; needs the Docker socket (see apps/onboarding/README.md)
#   backend | admin | storefront | caddy   the services deployment/docker-compose.yml runs
# Build from the repo root: scripts/docker-images.sh (or docker build -t vendra/vendra .)

# Dependencies, from the manifests only: editing code doesn't reinstall them.
FROM oven/bun:1.4.5-slim AS deps

WORKDIR /app

COPY package.json bun.lock ./
COPY apps/backend/package.json apps/backend/prisma.config.ts apps/backend/
COPY apps/backend/prisma apps/backend/prisma
COPY apps/admin/package.json apps/admin/
COPY apps/storefront/package.json apps/storefront/
COPY apps/onboarding/package.json apps/onboarding/
COPY packages/api/package.json packages/api/
COPY packages/ui/package.json packages/ui/
COPY packages/eslint-config/package.json packages/eslint-config/
COPY packages/typescript-config/package.json packages/typescript-config/

# The backend's postinstall generates the Prisma client from the schema copied above.
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --frozen-lockfile

# Next traces sharp (its image resizer, about 20 MB) into every build; no app resizes images
# (images.unoptimized in each next.config.ts), so the app stages delete it from their output.
ENV DROP_SHARP=".next/standalone/node_modules/.bun/sharp@* .next/standalone/node_modules/.bun/@img+* .next/standalone/node_modules/.bun/node_modules/sharp .next/standalone/node_modules/.bun/node_modules/@img .next/standalone/node_modules/.bun/next@*/node_modules/sharp"

# Each app builds in its own stage from its own sources, so a change to one app leaves the
# others cached, and their layers in the final image unchanged (upgrades only download changes).
FROM deps AS backend

COPY apps/backend apps/backend

# NODE_ENV here: bun build bakes its value in.
RUN cd apps/backend && NODE_ENV=production bun run build

FROM deps AS web

# The frontends typecheck against the backend's route types (packages/api).
COPY packages packages
COPY apps/backend apps/backend

FROM web AS admin

COPY apps/admin apps/admin

# API_URL only lets the build load lib/api.ts; the real one is read when the server runs.
RUN cd apps/admin && API_URL=http://backend:3002 bun run build && rm -rf $DROP_SHARP

FROM web AS storefront

COPY apps/storefront apps/storefront

RUN cd apps/storefront && API_URL=http://backend:3002 bun run build && rm -rf $DROP_SHARP

FROM deps AS onboarding

COPY packages packages
COPY apps/onboarding apps/onboarding

RUN cd apps/onboarding && bun run build && rm -rf $DROP_SHARP

# The image: Bun runs every part; Caddy and the Docker CLI come in as single binaries. Alpine,
# not Debian: about 110 MB smaller, and nothing the image runs needs glibc (the builds above
# stay on Debian, where every package has a prebuilt binary).
FROM oven/bun:1.4.5-alpine

WORKDIR /app

COPY --from=caddy:2 /usr/bin/caddy /usr/local/bin/caddy
COPY --from=docker:29-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker:29-cli /usr/local/libexec/docker/cli-plugins/docker-compose /usr/local/libexec/docker/cli-plugins/docker-compose

# Caddy's certificates and state, the backend's state and uploaded files (volumes in
# docker-compose.yml), writable by the bun user: a new volume takes the owner of the folder it's
# mounted on.
RUN mkdir -p /data /config /state /media && chown bun:bun /data /config /state /media

ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 \
  XDG_DATA_HOME=/data XDG_CONFIG_HOME=/config \
  VENDRA_DIR=/install TEMPLATES_DIR=/app/deployment

COPY --from=backend /app/apps/backend/dist backend/dist
COPY --from=backend /app/apps/backend/prisma/migrations backend/prisma/migrations
COPY --from=admin /app/apps/admin/.next/standalone admin
COPY --from=admin /app/apps/admin/.next/static admin/apps/admin/.next/static
COPY --from=storefront /app/apps/storefront/.next/standalone storefront
COPY --from=storefront /app/apps/storefront/.next/static storefront/apps/storefront/.next/static
COPY --from=onboarding /app/apps/onboarding/.next/standalone onboarding
COPY --from=onboarding /app/apps/onboarding/.next/static onboarding/apps/onboarding/.next/static
COPY deployment/docker-compose.yml deployment/Caddyfile deployment/Caddyfile.admin deployment/
COPY deployment/vendra.sh /usr/local/bin/vendra

# The image the installer starts the services from: itself. scripts/docker-images.sh sets it.
ARG VENDRA_IMAGE=vendra/vendra:latest
ENV VENDRA_IMAGE=$VENDRA_IMAGE

# Root only for the installer (the Docker socket needs it); every service runs as bun
# (docker-compose.yml), and none of them gets the socket.
ENTRYPOINT ["vendra"]
CMD ["install"]

EXPOSE 20080

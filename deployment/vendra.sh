#!/bin/sh
# Entrypoint of the vendra image: the first argument picks the role. docker-compose.yml runs
# each service with one; `docker run <namespace>/vendra` alone starts the installer.
set -e

role="${1:-install}"
[ $# -gt 0 ] && shift

# Next.js binds to $HOSTNAME, which Docker sets to the container id.
export HOSTNAME=0.0.0.0

case "$role" in
  install)
    # A bare `docker run <image>` can't install: only its flags give the socket and a volume.
    if [ ! -S /var/run/docker.sock ] || ! grep -q " /install " /proc/self/mountinfo; then
      cat >&2 <<EOM
The Vendra installer needs the Docker socket (to start Vendra's containers) and a volume
(for the install's settings and secrets). Run it like this, then open http://localhost:20080:

  docker run -it --rm -p 127.0.0.1:20080:20080 \\
    -v /var/run/docker.sock:/var/run/docker.sock \\
    -v vendra:/install \\
    ${VENDRA_IMAGE:-vendra/vendra}
EOM
      exit 1
    fi
    cd /app/onboarding
    PORT="${PORT:-20080}" EXIT_AFTER_INSTALL=true exec bun apps/onboarding/server.js
    ;;
  backend)
    cd /app/backend
    bun dist/scripts/migrate.js
    PORT=3002 exec bun dist/index.js
    ;;
  admin)
    cd /app/admin
    PORT=3001 exec bun apps/admin/server.js
    ;;
  storefront)
    cd /app/storefront
    PORT=3000 exec bun apps/storefront/server.js
    ;;
  caddy)
    config=/app/deployment/Caddyfile
    [ -n "${STOREFRONT_SITE:-}" ] || config=/app/deployment/Caddyfile.admin
    exec caddy run --config "$config" --adapter caddyfile
    ;;
  create-owner)
    exec bun /app/backend/dist/scripts/create-owner.js
    ;;
  check-storage)
    exec bun /app/backend/dist/scripts/check-storage.js
    ;;
  *)
    exec "$role" "$@"
    ;;
esac

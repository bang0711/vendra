#!/bin/sh
# Installs Vendra on this server:
#
#   curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/install.sh | sh
#
# Starts Vendra's installer, a web page that asks a few questions, then sets up and starts every
# service and stops by itself. Needs Docker. Options, as variables before `sh`:
#
#   VENDRA_VERSION=0.2.0   install that release instead of the latest
#   VENDRA_PORT=20080      the installer page's port on this server
set -eu

# Set by `bun run docker:release`: the Docker Hub repository the releases are pushed to.
IMAGE_REPO="bangdeptrai/vendra"

image="$IMAGE_REPO:${VENDRA_VERSION:-latest}"
port="${VENDRA_PORT:-20080}"

fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

[ -n "$IMAGE_REPO" ] || fail "Vendra has no published release yet."
command -v docker >/dev/null 2>&1 ||
  fail "Vendra runs on Docker; install it first: https://docs.docker.com/engine/install/"
docker info >/dev/null 2>&1 ||
  fail "Can't reach Docker. Start it, or run this as a user in the docker group (or with: | sudo sh)."

docker pull "$image"

cat <<EOM

Open http://localhost:$port to install Vendra.
On a remote server, connect from your own computer first, then open the same address:
  ssh -L $port:localhost:$port <you>@<this server>
The installer stops by itself when it's done; Ctrl+C cancels it.

EOM

# Only this server reaches the page (127.0.0.1): until the owner account exists, whoever
# opens it could claim the shop. The socket lets it start Vendra's containers; the vendra
# volume keeps the install's settings and secrets.
exec docker run --rm --init --name vendra-installer \
  -p "127.0.0.1:$port:20080" \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v vendra:/install \
  "$image"

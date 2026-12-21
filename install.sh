#!/bin/sh
# Installs Vendra on this server:
#
#   curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/install.sh | sh
#
# Starts Vendra's installer in the background: a web page that asks a few questions, then sets
# up and starts every service and stops by itself. Run again on an installed server, the page
# changes Vendra's addresses or database instead. Needs Docker. Options, as variables before `sh`:
#
#   VENDRA_VERSION=0.2.0   install that release instead of the latest
#   VENDRA_PORT=20080      the installer page's port on this server
set -eu

# Set by `bun run docker:release`: the Docker Hub repository the releases are pushed to.
IMAGE_REPO="bangdeptrai/vendra"

image="$IMAGE_REPO:${VENDRA_VERSION:-latest}"
port="${VENDRA_PORT:-20080}"
name=vendra-installer
volume=vendra
url="http://localhost:$port"
installed=''

# Output: the same block opens uninstall.sh. Colors only on a terminal, never with NO_COLOR
# (https://no-color.org); 161 is the 256-color shade closest to the brand's #d61f5b.
if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  tty=1
  bold=$(printf '\033[1m') dim=$(printf '\033[2m') reset=$(printf '\033[0m')
  green=$(printf '\033[32m') red=$(printf '\033[31m') brand=$(printf '\033[38;5;161m')
else
  tty='' bold='' dim='' reset='' green='' red='' brand=''
fi

# The logo (a receipt with a v cut out and a torn edge), the name, and what this script does.
banner() {
  if [ -z "$tty" ]; then
    printf '\n  Vendra: %s\n\n' "$1"
    return
  fi
  printf '\n'
  printf '  %s▄█████████▄%s\n' "$brand" "$reset"
  printf '  %s███▀▀▀▀▀███%s   %sVendra%s\n' "$brand" "$reset" "$bold" "$reset"
  printf '  %s████   ████%s   %sSelf-hosted commerce%s\n' "$brand" "$reset" "$dim" "$reset"
  printf '  %s█████▄█████%s\n' "$brand" "$reset"
  printf '  %s███████████%s   %s%s%s\n' "$brand" "$reset" "$brand$bold" "$1" "$reset"
  printf '  %s▀█▀▀▀█▀▀▀█▀%s\n\n' "$brand" "$reset"
}

# A step shows as "○ 2/3 Doing…" on a terminal, then turns into "✓ 2/3 Done" on the same line.
# Set total before the first step.
n=0 total=0
step() {
  n=$((n + 1))
  [ -z "$tty" ] || printf '  %s○ %s/%s%s %s' "$dim" "$n" "$total" "$reset" "$1"
}
ok() {
  [ -z "$tty" ] || printf '\r\033[K'
  printf '  %s✓%s %s%s/%s%s %s\n' "$green" "$reset" "$dim" "$n" "$total" "$reset" "$1"
}
fail() {
  [ -z "$tty" ] || printf '\r\033[K'
  printf '  %s✗ %s%s\n' "$red" "$1" "$reset" >&2
  shift
  for text in "$@"; do printf '%s\n' "$text" | sed 's/^/    /' >&2; done
  printf '\n' >&2
  exit 1
}

banner "Install"

[ -n "$IMAGE_REPO" ] || fail "Vendra has no published release yet."
command -v docker >/dev/null 2>&1 ||
  fail "Vendra runs on Docker. Install it first:" "https://docs.docker.com/engine/install/"
docker info >/dev/null 2>&1 ||
  fail "Can't reach Docker." "Start it, or run this as a user in the docker group (or with: | sudo sh)."

running=$(docker ps -q --filter "name=^$name\$")
# Docker, then download and start, unless the installer is already up.
if [ -n "$running" ]; then total=2; else total=3; fi
step "Checking Docker…"
ok "Docker is ready"

if [ -n "$running" ]; then
  # Its own port, which may differ from this run's VENDRA_PORT.
  url="http://localhost:$(docker port "$name" 20080 | sed -n '1s/.*://p')"
  port=${url##*:}
  step "Finding the installer…"
  ok "The installer is already running"
else
  step "Downloading Vendra (the first time takes a minute)…"
  out=$(docker pull -q "$image" 2>&1) || fail "Couldn't download $image:" "$out"
  # The release the image was built as, e.g. bangdeptrai/vendra:0.2.0 for :latest.
  release=$(docker image inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$image" |
    sed -n 's/^VENDRA_IMAGE=.*://p')
  # The installer runs its checks and services under that release name, without pulling.
  [ -z "$release" ] || docker tag "$image" "$IMAGE_REPO:$release"
  ok "Downloaded Vendra ${release:-$image}"

  # An earlier install leaves its settings in the volume, marked INSTALLED_AT.
  admin=$(docker run --rm --entrypoint sh -v "$volume:/install" "$image" -c \
    "grep -q '^INSTALLED_AT=' /install/.env 2>/dev/null && sed -n \"s/^ADMIN_URL='\\(.*\\)'\$/\\1/p\" /install/.env" ||
    true)
  # Then the installer opens on its Change settings page instead of the wizard.
  installed=$admin

  step "Starting the installer…"
  # Only this server reaches the page (127.0.0.1): until the owner account exists, whoever
  # opens it could claim the shop. The socket lets it start Vendra's containers; the volume
  # keeps the install's settings and secrets. --rm: it's gone once it stops.
  out=$(docker run --detach --rm --init --name "$name" \
    -p "127.0.0.1:$port:20080" \
    -v /var/run/docker.sock:/var/run/docker.sock \
    -v "$volume:/install" \
    "$image" 2>&1) || {
    docker rm -f "$name" >/dev/null 2>&1 || true
    case "$out" in
    *"port is already allocated"* | *"address already in use"*)
      fail "Port $port is in use on this server. Pick another one:" \
        "curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/install.sh | VENDRA_PORT=$((port + 1)) sh"
      ;;
    *) fail "Couldn't start the installer:" "$out" ;;
    esac
  }

  tries=0
  until docker logs "$name" 2>&1 | grep -q "Ready in"; do
    docker inspect "$name" >/dev/null 2>&1 ||
      fail "The installer stopped right away. Run this again to retry."
    tries=$((tries + 1))
    [ "$tries" -le 60 ] || fail "The installer didn't start in time." "See why: docker logs $name"
    sleep 0.5
  done
  ok "The installer is running"
fi

if [ -n "$installed" ]; then
  printf '\n  Vendra is already installed here; sign in at %s%s%s.\n' "$bold" "$installed" "$reset"
  printf '  To change its addresses or database, open %s%s%s.\n\n' "$bold" "$url" "$reset"
else
  printf '\n  Open %s%s%s to install Vendra.\n\n' "$bold" "$url" "$reset"
fi

# Over SSH, the page is on the server: forward its port to this computer first.
server=$(printf '%s' "${SSH_CONNECTION:-}" | cut -d' ' -f3)
printf '  %sOn a remote server, run this on your own computer first, then open the address above:%s\n' "$dim" "$reset"
printf '    ssh -L %s:localhost:%s %s@%s\n\n' "$port" "$port" "${SUDO_USER:-$(id -un)}" "${server:-<this server>}"

printf '  %sIt runs in the background, so you can close this terminal. It stops by itself once\n' "$dim"
printf '  Vendra is installed or the changes are applied. To cancel: docker stop %s%s\n\n' "$name" "$reset"

#!/bin/sh
# Removes Vendra from this server:
#
#   curl -fsSL https://raw.githubusercontent.com/bang0711/vendra/main/uninstall.sh | sh
#
# Stops and removes Vendra's containers, then its data: the database, the install's settings
# and secrets, and the HTTPS certificates. An external database is left alone. Options, after
# `sh -s --`:
#
#   --keep-data   keep the data, so installing again picks it up
#   --yes         don't ask first (for scripts)
set -eu

# Set by `bun run docker:release`, like install.sh: the images to remove.
IMAGE_REPO="bangdeptrai/vendra"

# docker-compose.yml's `name:`, which Compose puts on every container, volume and network.
project=vendra-prod
installer=vendra-installer
volume=vendra

keep_data='' yes=''
for arg in "$@"; do
  case "$arg" in
  --keep-data) keep_data=1 ;;
  --yes) yes=1 ;;
  *) printf 'Unknown option: %s (use --keep-data or --yes)\n' "$arg" >&2 && exit 1 ;;
  esac
done

# Output: the same block opens install.sh. Colors only on a terminal, never with NO_COLOR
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

banner "Uninstall"

command -v docker >/dev/null 2>&1 || fail "Docker isn't installed, so neither is Vendra."
docker info >/dev/null 2>&1 ||
  fail "Can't reach Docker." "Start it, or run this as a user in the docker group (or with: | sudo sh)."

label="label=com.docker.compose.project=$project"
containers=$(docker ps -aq --filter "$label"; docker ps -aq --filter "name=^$installer\$")
volumes=$(docker volume ls -q --filter "$label"; docker volume ls -q --filter "name=^$volume\$")
networks=$(docker network ls -q --filter "$label")
images=$(docker images --format '{{.Repository}}:{{.Tag}}' "$IMAGE_REPO")
# The database and test-inbox images Vendra pulled; removed unless another container uses them.
shared=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^(postgres:17|axllent/mailpit:v1)$' || true)

if [ -z "$containers$volumes$networks$images" ]; then
  printf "  Vendra isn't installed on this server.\n\n"
  exit 0
fi

# Its own database lives in a volume; an external one is only named in the settings.
external=''
if [ -n "$(docker volume ls -q --filter "name=^$volume\$")" ] && [ -n "$images" ]; then
  external=$(docker run --rm --entrypoint cat -v "$volume:/install" \
    "$(printf '%s' "$images" | head -1)" /install/.env 2>/dev/null |
    sed -n "s/^DATABASE_URL='[^@]*@\([^/:']*\).*/\1/p" || true)
fi

count() { printf '%s' "$1" | grep -c . || true; }
printf '  This removes from this server:\n'
[ -z "$containers" ] || printf '    • Its %s containers: the shop and its services\n' "$(count "$containers")"
if [ -n "$keep_data" ]; then
  printf '    %s• The data stays: database, settings and certificates (--keep-data)%s\n' "$dim" "$reset"
elif [ -n "$volumes" ]; then
  printf '    • %sAll its data%s: the database, the settings and secrets, the HTTPS certificates\n' "$bold" "$reset"
fi
[ -z "$images" ] || printf '    • The Vendra images (%s)\n' "$IMAGE_REPO"
[ -z "$shared" ] || printf '    • The images it pulled: %s, unless another container uses them\n' "$(printf '%s' "$shared" | tr '\n' ' ' | sed 's/ $//; s/ /, /g')"
[ -z "$external" ] || printf '    %s• Your external database at %s is left alone%s\n' "$dim" "$external" "$reset"
printf '\n'

if [ -z "$yes" ]; then
  # `curl | sh` feeds this script on stdin, so the answer comes from the terminal itself.
  # A failed `exec` redirection ends the shell, so try opening the terminal in a subshell first.
  (: </dev/tty) 2>/dev/null ||
    fail "Can't ask for confirmation here." "To go ahead anyway: ... | sh -s -- --yes"
  exec 3</dev/tty
  printf '  Remove all of this? %s[y/N]%s ' "$bold" "$reset"
  read -r answer <&3 || answer=''
  exec 3<&-
  # No by default: Enter alone must never delete data.
  case "$answer" in
    [yY] | [yY][eE][sS]) ;;
    *) fail "Cancelled; nothing was removed." ;;
  esac
  printf '\n'
fi

# One step each: containers, data, images.
[ -z "$containers" ] || total=$((total + 1))
[ -z "$volumes" ] || [ -n "$keep_data" ] || total=$((total + 1))
[ -z "$images$shared" ] || total=$((total + 1))

if [ -n "$containers" ]; then
  step "Stopping Vendra…"
  # shellcheck disable=SC2086 # one id per word
  docker rm -f $containers >/dev/null
  ok "Stopped and removed the containers"
fi

if [ -n "$networks" ]; then
  # shellcheck disable=SC2086
  docker network rm $networks >/dev/null
fi

if [ -n "$volumes" ] && [ -z "$keep_data" ]; then
  step "Deleting the data…"
  # shellcheck disable=SC2086
  docker volume rm $volumes >/dev/null
  ok "Deleted the data"
fi

kept=''
if [ -n "$images$shared" ]; then
  step "Removing the images…"
  # By name, not id: an id can carry other repositories' tags too.
  # shellcheck disable=SC2086
  [ -z "$images" ] || docker rmi $images >/dev/null
  # After the containers are gone, so only another app's container (running or stopped) keeps one.
  for image in $shared; do
    [ -z "$(docker ps -aq --filter "ancestor=$image")" ] && docker rmi "$image" >/dev/null 2>&1 ||
      kept="$kept $image"
  done
  ok "Removed the images"
fi

printf '\n  %sVendra is uninstalled.%s\n' "$bold" "$reset"
if [ -n "$keep_data" ]; then
  printf '  %sThe data is kept: installing again with install.sh picks it up.%s\n' "$dim" "$reset"
fi
[ -z "$kept" ] || printf '  %sKept%s: other containers still use them.%s\n' "$dim" "$kept" "$reset"
printf '\n'

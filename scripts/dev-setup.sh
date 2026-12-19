#!/usr/bin/env bash
# Runs before `bun run dev`: gets a fresh clone ready to start. Once it's ready, it does nothing.
# (The database tables are the backend's job: its dev script applies pending migrations.)
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d node_modules ] || bun install

# Each app's env file from its .env.example; never overwrites one that exists.
copy_env() {
  [ -f "$2" ] && return 1
  cp "$1" "$2"
  echo "[setup] created $2 from $1"
}

copy_env apps/admin/.env.example apps/admin/.env.local || true
copy_env apps/storefront/.env.example apps/storefront/.env.local || true

# A new backend .env gets its own auth secret (only a new one: changing it signs everyone out).
if copy_env apps/backend/.env.example apps/backend/.env; then
  secret=$(openssl rand -hex 32)
  sed -i.bak "s/^BETTER_AUTH_SECRET=\$/BETTER_AUTH_SECRET=$secret/" apps/backend/.env
  rm apps/backend/.env.bak
fi

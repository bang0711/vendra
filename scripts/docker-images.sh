#!/usr/bin/env bash
# Builds the vendra image (every part of Vendra, see the root Dockerfile), tagged
# <namespace>/vendra:<version> and :latest; with --push, pushes both to Docker Hub
# (run `docker login` first) and points install.sh and uninstall.sh at <namespace>/vendra.
#
#   scripts/docker-images.sh [--push] [namespace] [version]
#
# namespace: your Docker Hub user or organization (default: vendra, fine for local use)
# version:   default: the version in the root package.json
#
#   bun run docker:build                     # local image: vendra/vendra
#   bun run docker:release -- myname         # build and push myname/vendra:<version> and :latest
#   bun run docker:release -- myname 0.2.0   # same, as version 0.2.0
set -euo pipefail

cd "$(dirname "$0")/.."

push=false
if [[ "${1:-}" == "--push" ]]; then
  push=true
  shift
fi

namespace="${1:-vendra}"
version="${2:-$(bun -e 'console.log(require("./package.json").version)')}"
image="$namespace/vendra"

if $push && [[ "$namespace" == "vendra" ]]; then
  echo "Give your Docker Hub namespace to push: scripts/docker-images.sh --push <namespace>" >&2
  exit 1
fi

# VENDRA_IMAGE: the installer starts every service from this exact image, so :latest installs
# the release it was built as.
docker build --build-arg "VENDRA_IMAGE=$image:$version" -t "$image:$version" -t "$image:latest" .

if $push; then
  docker push "$image:$version"
  docker push "$image:latest"

  # install.sh and uninstall.sh (served from GitHub) use whatever repository they name.
  for script in install.sh uninstall.sh; do
    sed -i.bak "s#^IMAGE_REPO=.*#IMAGE_REPO=\"$image\"#" "$script" && rm "$script.bak"
  done
  repo=$(git remote get-url origin | sed -E 's#^(git@github.com:|https://github.com/)##; s#\.git$##')
  echo
  echo "Published $image:$version."
  [ -z "$(git status --porcelain install.sh uninstall.sh)" ] ||
    echo "install.sh and uninstall.sh now use $image: commit and push them."
  echo "Install with:"
  echo "  curl -fsSL https://raw.githubusercontent.com/$repo/main/install.sh | sh"
fi

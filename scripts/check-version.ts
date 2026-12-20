// Checks the version in package.json before a release: a valid version, not lower than any
// release so far. Prints whether it's new; in GitHub Actions also writes release= and version=
// to the step's outputs. Exits 1 when the version can't be released.
//
//   bun scripts/check-version.ts   (bun run version:check)
import { appendFile } from "node:fs/promises"

import { $ } from "bun"

import pkg from "../package.json"

// Semantic Versioning (semver.org): 1.2.3 or 1.2.3-beta.1. No "+build" part: Docker tags can't
// hold a "+".
const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-(0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(\.(0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)?$/

const version = pkg.version

function done(release: boolean, message: string) {
  console.log(message)
  if (process.env.GITHUB_OUTPUT)
    return appendFile(
      process.env.GITHUB_OUTPUT,
      `release=${release}\nversion=${version}\n`
    )
}

if (!SEMVER.test(version)) {
  console.error(
    `"${version}" in package.json isn't a valid version: use 1.2.3, or 1.2.3-beta.1 for a prerelease.`
  )
  process.exit(1)
}

// Releases are git tags v1.2.3, made by the release workflow.
const released = (await $`git tag --list "v*"`.text())
  .split("\n")
  .map((tag) => tag.slice(1))
  .filter((tag) => SEMVER.test(tag))
const newest = released.sort(Bun.semver.order).at(-1)

if (released.includes(version)) {
  await done(
    false,
    `${version} is already released: raise the version in package.json to release.`
  )
} else if (newest && Bun.semver.order(version, newest) < 0) {
  console.error(
    `${version} is lower than the latest release, ${newest}: raise it in package.json.`
  )
  process.exit(1)
} else {
  // Before the workflow existed, releases were pushed by hand without a git tag.
  const image = (await Bun.file("install.sh").text()).match(
    /^IMAGE_REPO="(.+)"$/m
  )?.[1]
  const onHub =
    image &&
    (await fetch(
      `https://hub.docker.com/v2/repositories/${image}/tags/${version}`
    ).then(
      (res) => res.ok,
      () => false
    ))

  if (onHub)
    await done(
      false,
      `${image}:${version} is already on Docker Hub: raise the version in package.json to release.`
    )
  else await done(true, `${version} is new: it will be released.`)
}

// Creates the admin's owner account on a fresh install; the installer runs it inside the
// backend container: `docker compose exec -T backend vendra create-owner`.
// Reads {"email","password"} as JSON on stdin, so the password never shows in a process list.
// First: a database switched to in Admin > Database replaces DATABASE_URL before anything connects.
import "../lib/database-url"

import { SignInSettingsService } from "../api/v1/sign-in-settings/sign-in-settings.service"
import { auth } from "../lib/auth"

const { email, password } = (await Bun.stdin.json()) as {
  email?: unknown
  password?: unknown
}

if (typeof email !== "string" || typeof password !== "string") {
  console.error('Expected {"email": string, "password": string} on stdin.')
  process.exit(1)
}

if ((await SignInSettingsService.public()).hasOwner) {
  console.error("This install already has an owner.")
  process.exit(1)
}

// Same path as signing up on the sign-in page: Better Auth's checks, then the first account
// becomes the owner (lib/auth.ts).
try {
  await auth.api.signUpEmail({
    body: { email, password, name: email.split("@")[0] ?? email },
  })
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}

console.log(`Owner account created for ${email}.`)
process.exit(0)

import "server-only"

import { docker } from "./docker"

// Where Admin > Database saves a switch to another database, in the backend's own volume
// (STATE_DIR in docker-compose.yml). The backend reads it at start, before .env's DATABASE_URL.
const SWITCH_FILE = "/state/database-url"

/** Runs one command in a throwaway backend container, which mounts the backend's volume. */
const inBackend = (dir: string, command: string[]) =>
  docker(
    [
      "compose",
      "run",
      "--rm",
      "--no-deps",
      "-T",
      "--entrypoint",
      command[0]!,
      "backend",
      ...command.slice(1),
    ],
    { cwd: dir, timeoutMs: 2 * 60_000 }
  )

/** The database Admin > Database switched Vendra to; null when it didn't (or can't be read). */
export async function switchedDatabaseUrl(dir: string) {
  const read = await inBackend(dir, ["cat", SWITCH_FILE])
  return (read.code === 0 && read.stdout.trim()) || null
}

/** Forgets the switch, once .env holds its URL. Resolves with whether it worked. */
export async function clearSwitchedDatabase(dir: string) {
  return (await inBackend(dir, ["rm", "-f", SWITCH_FILE])).code === 0
}

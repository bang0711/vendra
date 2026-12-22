// The installer's storage Test: `vendra check-storage` in a throwaway container, with the
// STORAGE_* settings it's about to write in the environment. Saves, reads back and deletes a test
// file; prints why it failed, or nothing.
import { check, installer } from "../lib/storage/connect"

const failed = await check(installer)
if (failed) {
  console.error(failed)
  process.exit(1)
}

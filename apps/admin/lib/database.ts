import type { Api } from "@workspace/api"

type Data<T extends (...args: never[]) => Promise<{ data: unknown }>> =
  NonNullable<Awaited<ReturnType<T>>["data"]>

/** Admin > Database: the database in use, without its password. */
export type CurrentDatabase = Data<Api["database"]["get"]>

/** Another database, connected to: its version, and whether a shop is there already. */
export type CheckedDatabase = Data<Api["database"]["check"]>

/** A copy into another database: running, done or failed, and how far it got. */
export type CopyJob = NonNullable<Data<Api["database"]["copyJob"]>["job"]>

/** Waiting for its turn, or copying: not finished. */
export const copyActive = (job: CopyJob | null) =>
  job?.state === "queued" || job?.state === "running"

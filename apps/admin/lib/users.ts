import type { Api } from "@workspace/api"

type Data<T extends (...args: never[]) => Promise<{ data: unknown }>> =
  NonNullable<Awaited<ReturnType<T>>["data"]>

/** A person with an account, as Admin > Users lists them. */
export type Account = Data<Api["user"]["list"]>[number]

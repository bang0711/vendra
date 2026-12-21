import type { Api } from "@workspace/api"

/** Admin > Email: the SMTP server and where it was set. The password itself never comes back. */
export type EmailSettings = NonNullable<
  Awaited<ReturnType<Api["emailSettings"]["get"]>>["data"]
>

export type EmailSource = EmailSettings["source"]

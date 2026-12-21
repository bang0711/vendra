import type { EmailSource } from "@/lib/email-settings"

/** The badge on Admin > Email: where the SMTP settings in use come from. */
export const EMAIL_SOURCES: Record<
  EmailSource,
  { label: string; variant: "success-light" | "info-light" | "warning-light" }
> = {
  admin: { label: "Set here", variant: "success-light" },
  installer: { label: "From the installer", variant: "info-light" },
  off: { label: "Off", variant: "warning-light" },
}

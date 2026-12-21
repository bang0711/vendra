import type { Api } from "@workspace/api"

import {
  presetById,
  presetForHost,
  type SmtpPresetId,
} from "@/config/smtp-presets"
import type { EmailSettings } from "@/lib/email-settings"

/** What Save and Send test email send. */
export type SmtpBody = Parameters<Api["emailSettings"]["update"]>[0]

/** The Email form while it's being edited. Fields a preset fixes are ignored. */
export type SmtpDraft = {
  preset: SmtpPresetId
  host: string
  port: string
  /** The chosen host of a preset with several (Mailgun's US or EU). */
  choice: string
  region: string
  user: string
  /** Empty: keep the stored one. */
  pass: string
  from: string
}

/** The form as the saved settings fill it in. */
export function draftOf(settings: EmailSettings): SmtpDraft {
  const preset = settings.host
    ? presetForHost(settings.host)
    : presetById("gmail")
  return {
    preset: preset.id,
    host: settings.host,
    port: String(settings.port),
    choice: preset.hosts?.some((h) => h.host === settings.host)
      ? settings.host
      : (preset.hosts?.[0]?.host ?? ""),
    region: preset.region?.match.exec(settings.host)?.[1] ?? "",
    user: settings.user,
    pass: "",
    from: settings.from,
  }
}

/** Can the stored password stay? Only for the same provider as saved. */
export const keepsPassword = (draft: SmtpDraft, settings: EmailSettings) =>
  settings.hasPassword && draft.preset === draftOf(settings).preset

/** The settings to send: the preset's host, port and username, plus what the owner entered. */
export function smtpBody(draft: SmtpDraft): SmtpBody {
  const preset = presetById(draft.preset)
  const pass = draft.pass.trim()
  const host =
    preset.host ??
    (preset.hosts
      ? draft.choice
      : preset.region
        ? preset.region.host(draft.region.trim())
        : draft.host.trim())
  return {
    host,
    port: preset.port ?? Number(draft.port),
    user: preset.user ?? draft.user.trim(),
    pass: pass || undefined,
    from: draft.from.trim(),
  }
}

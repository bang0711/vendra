import { Server } from "lucide-react"

import type { Credential } from "@workspace/ui/components/credential-field"
import type { Logo } from "@workspace/ui/components/provider-logo"

/** A field the owner fills in for a provider. */
export type CredentialField = Credential

export type SmtpPresetId =
  "gmail" | "outlook" | "resend" | "mailgun" | "ses" | "brevo" | "custom"

/**
 * An email provider's SMTP details, so the owner only enters their credentials. Without `host`,
 * `hosts` or `region`, the owner enters the host (and without `port`, the port) themselves.
 */
export type SmtpPreset = {
  id: SmtpPresetId
  name: string
  description: string
  /** Its logo (files in public/brands; `dark` for dark mode), or a plain icon when there's
   * no logo to use. */
  logo: Logo
  host?: string
  /** One host per kind of account or data region, e.g. Mailgun's US and EU; `hostsLabel`
   * names the choice. */
  hosts?: { label: string; host: string }[]
  hostsLabel?: string
  /** The host follows a region the owner enters, e.g. Amazon SES. */
  region?: CredentialField & {
    host: (region: string) => string
    match: RegExp
    pattern: string
  }
  port?: number
  /** The provider's fixed SMTP username. */
  user?: string
  userField?: CredentialField
  passField?: CredentialField
  /** Where to get the credentials. */
  docs?: { label: string; url: string }
}

export const SMTP_PRESETS: SmtpPreset[] = [
  {
    id: "gmail",
    name: "Gmail",
    description: "A Gmail or Google Workspace account.",
    logo: { light: "/brands/gmail.svg" },
    host: "smtp.gmail.com",
    port: 465,
    userField: { label: "Gmail address", placeholder: "you@gmail.com" },
    passField: {
      label: "App password",
      description:
        "Not your Google password: an app password, which needs 2-Step Verification.",
    },
    docs: {
      label: "Create an app password",
      url: "https://myaccount.google.com/apppasswords",
    },
  },
  {
    id: "outlook",
    name: "Outlook",
    description: "Outlook.com or Microsoft 365.",
    logo: { light: "/brands/outlook.svg" },
    hostsLabel: "Account",
    hosts: [
      { label: "Outlook.com", host: "smtp-mail.outlook.com" },
      { label: "Microsoft 365", host: "smtp.office365.com" },
    ],
    port: 587,
    userField: { label: "Email address", placeholder: "you@outlook.com" },
    passField: {
      label: "Password",
      description:
        "Use an app password if your account has one. Microsoft blocks password sign-in for SMTP on many accounts; for Microsoft 365, an admin must turn on SMTP AUTH for the mailbox.",
    },
    docs: {
      label: "SMTP settings for Outlook",
      url: "https://support.microsoft.com/office/pop-imap-and-smtp-settings-for-outlook-com-d088b986-291d-42b8-9564-9c414e2aa040",
    },
  },
  {
    id: "resend",
    name: "Resend",
    description: "Email for developers.",
    logo: {
      light: "/brands/resend-light.svg",
      dark: "/brands/resend-dark.svg",
    },
    host: "smtp.resend.com",
    port: 465,
    user: "resend",
    passField: { label: "API key", placeholder: "re_…" },
    docs: { label: "Create an API key", url: "https://resend.com/api-keys" },
  },
  {
    id: "mailgun",
    name: "Mailgun",
    description: "Sending from your own domain.",
    logo: { light: "/brands/mailgun.svg" },
    hostsLabel: "Region",
    hosts: [
      { label: "US", host: "smtp.mailgun.org" },
      { label: "EU", host: "smtp.eu.mailgun.org" },
    ],
    port: 587,
    userField: {
      label: "SMTP login",
      placeholder: "postmaster@mg.example.com",
    },
    passField: { label: "SMTP password" },
    docs: {
      label: "Find your SMTP credentials",
      url: "https://app.mailgun.com/",
    },
  },
  {
    id: "ses",
    name: "Amazon SES",
    description: "AWS Simple Email Service.",
    logo: {
      light: "/brands/aws-light.svg",
      dark: "/brands/aws-dark.svg",
    },
    region: {
      label: "Region",
      placeholder: "us-east-1",
      description: "Where your SES account sends from.",
      host: (region) => `email-smtp.${region}.amazonaws.com`,
      match: /^email-smtp\.([a-z0-9-]+)\.amazonaws\.com$/,
      pattern: "[a-z]{2}(-[a-z]+)+-[0-9]",
    },
    port: 587,
    userField: { label: "SMTP username" },
    passField: {
      label: "SMTP password",
      description: "SMTP credentials from the SES console, not your AWS keys.",
    },
    docs: {
      label: "Create SMTP credentials",
      url: "https://console.aws.amazon.com/ses/home#/smtp",
    },
  },
  {
    id: "brevo",
    name: "Brevo",
    description: "Formerly Sendinblue.",
    logo: { light: "/brands/brevo.svg" },
    host: "smtp-relay.brevo.com",
    port: 587,
    userField: { label: "SMTP login" },
    passField: { label: "SMTP key" },
    docs: {
      label: "Create an SMTP key",
      url: "https://app.brevo.com/settings/keys/smtp",
    },
  },
  {
    id: "custom",
    name: "Custom SMTP",
    description: "Any other server.",
    logo: Server,
    userField: { label: "Username" },
    passField: { label: "Password" },
  },
]

export const presetById = (id: SmtpPresetId) =>
  SMTP_PRESETS.find((p) => p.id === id) ?? SMTP_PRESETS.at(-1)!

/** The preset a saved host belongs to; Custom SMTP when none. */
export function presetForHost(host: string): SmtpPreset {
  return (
    SMTP_PRESETS.find(
      (p) =>
        p.host === host ||
        p.hosts?.some((h) => h.host === host) ||
        p.region?.match.test(host)
    ) ?? presetById("custom")
  )
}

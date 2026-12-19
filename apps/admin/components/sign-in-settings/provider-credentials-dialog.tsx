"use client"

import { Copy, ExternalLink } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

import { FormError } from "@/components/auth/form-error"
import { SOCIAL_PROVIDERS } from "@/config/social-providers"
import { api } from "@/lib/api"
import type { SocialProvider } from "@/lib/sign-in-settings"

type Result = { data: SocialProvider | null; error: { value: unknown } | null }

/**
 * Client ID and secret for one provider, saved right away (not with the page's Save). The
 * stored secret is never shown; leaving the field empty keeps it.
 */
export function ProviderCredentialsDialog({
  provider,
  onSaved,
}: {
  provider: SocialProvider
  onSaved: (provider: SocialProvider) => void
}) {
  const { name, consoleUrl, consoleName } = SOCIAL_PROVIDERS[provider.id]
  const savedInAdmin = provider.configured
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<"save" | "remove" | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function send(kind: "save" | "remove", call: () => Promise<Result>) {
    setPending(kind)
    setError(null)
    try {
      const { data, error } = await call()
      if (!data) {
        const value = error?.value as { message?: string } | undefined
        setError(value?.message ?? "Couldn't save. Try again.")
        return
      }
      onSaved(data)
      setOpen(false)
      toast.success(
        kind === "save" ? `${name} keys saved` : `${name} keys removed`
      )
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(null)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // The dialog renders in a portal, but React still bubbles submit to the page's form.
    event.stopPropagation()
    const form = new FormData(event.currentTarget)
    const clientId = String(form.get("clientId")).trim()
    const clientSecret = String(form.get("clientSecret")).trim()
    void send("save", () =>
      api.signInSettings.saveProvider(provider.id, {
        clientId,
        clientSecret: clientSecret || undefined,
      })
    )
  }

  async function copyRedirectUri() {
    await navigator.clipboard.writeText(provider.redirectUri)
    toast.success("Redirect URI copied")
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setError(null)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Configure
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{name} sign-in</DialogTitle>

            <DialogDescription>
              Create an OAuth app in the {consoleName}, add the redirect URI
              below to it, then paste its keys here.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${provider.id}-redirect`}>
                Redirect URI
              </FieldLabel>

              <div className="flex gap-2">
                <Input
                  id={`${provider.id}-redirect`}
                  value={provider.redirectUri}
                  readOnly
                />

                <TooltipAction label="Copy">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copy redirect URI"
                    onClick={copyRedirectUri}
                  >
                    <Copy aria-hidden="true" />
                  </Button>
                </TooltipAction>
              </div>

              <FieldDescription>
                <a href={consoleUrl} target="_blank" rel="noreferrer">
                  {`Open the ${consoleName}`}

                  <ExternalLink
                    aria-hidden="true"
                    className="ml-1 inline size-3"
                  />
                </a>
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor={`${provider.id}-client-id`}>
                Client ID
              </FieldLabel>

              <Input
                id={`${provider.id}-client-id`}
                name="clientId"
                defaultValue={savedInAdmin ? (provider.clientId ?? "") : ""}
                autoComplete="off"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={`${provider.id}-client-secret`}>
                Client secret
              </FieldLabel>

              <Input
                id={`${provider.id}-client-secret`}
                name="clientSecret"
                type="password"
                autoComplete="new-password"
                placeholder={
                  savedInAdmin ? "Saved. Leave empty to keep it." : ""
                }
                required={!savedInAdmin}
              />

              <FieldDescription>
                Stored encrypted. It&apos;s never shown again.
              </FieldDescription>
            </Field>

            <FormError message={error} />
          </FieldGroup>

          <DialogFooter>
            {savedInAdmin && (
              <Button
                type="button"
                variant="destructive"
                className="sm:mr-auto"
                disabled={pending !== null}
                onClick={() =>
                  send("remove", () =>
                    api.signInSettings.removeProvider(provider.id)
                  )
                }
              >
                {pending === "remove" && <Spinner aria-hidden="true" />}
                Remove keys
              </Button>
            )}

            <DialogClose render={<Button type="button" variant="ghost" />}>
              Cancel
            </DialogClose>

            <Button type="submit" disabled={pending !== null}>
              {pending === "save" && <Spinner aria-hidden="true" />}
              Save keys
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

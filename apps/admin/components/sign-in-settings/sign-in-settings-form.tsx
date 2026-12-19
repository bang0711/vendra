"use client"

import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Spinner } from "@workspace/ui/components/spinner"

import { FormError } from "@/components/auth/form-error"
import { EMAIL_METHODS } from "@/config/sign-in-methods"
import { api } from "@/lib/api"
import {
  DEFAULT_APP_NAME,
  type PublicSignInSettings,
  type SignInSettings,
  type SocialProvider,
  type SocialProviderId,
} from "@/lib/sign-in-settings"

import { AllowlistEditor } from "./allowlist-editor"
import { ApplicationNameField } from "./application-name-field"
import { MethodSection } from "./method-section"
import { MethodSwitch } from "./method-switch"
import { ProviderRow } from "./provider-row"
import { SignInPreview } from "./sign-in-preview"
import { SignUpModeField } from "./sign-up-mode-field"

/** What the page's Save sends. Provider keys are saved on their own, from their dialog. */
type Draft = Omit<SignInSettings, "providers"> & {
  enabledProviders: SocialProviderId[]
}

const draftOf = (s: SignInSettings): Draft => ({
  appName: s.appName,
  password: s.password,
  emailCode: s.emailCode,
  magicLink: s.magicLink,
  signUpMode: s.signUpMode,
  allowlist: s.allowlist,
  enabledProviders: s.providers.filter((p) => p.enabled).map((p) => p.id),
})

/** Admin > Sign-in: name, methods, providers' keys and sign-ups, with a live preview. */
export function SignInSettingsForm({ initial }: { initial: SignInSettings }) {
  const [providers, setProviders] = useState(initial.providers)
  const [saved, setSaved] = useState(() => draftOf(initial))
  const [draft, setDraft] = useState(() => draftOf(initial))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const social = providers
    .filter((p) => p.configured && draft.enabledProviders.includes(p.id))
    .map((p) => p.id)
  const anyMethodOn =
    social.length > 0 || draft.password || draft.emailCode || draft.magicLink
  const nameOk = draft.appName.trim() !== ""
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  const preview: PublicSignInSettings = {
    appName: draft.appName.trim() || DEFAULT_APP_NAME,
    password: draft.password,
    emailCode: draft.emailCode,
    magicLink: draft.magicLink,
    social,
    hasOwner: true, // only the owner sees this page
  }

  const update = (patch: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...patch }))

  function setProviderEnabled(id: SocialProviderId, on: boolean) {
    const others = draft.enabledProviders.filter((p) => p !== id)
    // Keep the configured list's order so the sign-in page's order is stable.
    const next = on ? [...others, id] : others
    update({
      enabledProviders: providers
        .map((p) => p.id)
        .filter((p) => next.includes(p)),
    })
  }

  const replaceProvider = (next: SocialProvider) =>
    setProviders((list) => list.map((p) => (p.id === next.id ? next : p)))

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      const { data, error } = await api.signInSettings.update({
        ...draft,
        appName: draft.appName.trim(),
      })
      if (error) {
        const value = error.value as { message?: string } | undefined
        setError(value?.message ?? "Couldn't save. Try again.")
        return
      }
      const next = draftOf(data)
      setProviders(data.providers)
      setSaved(next)
      setDraft(next)
      toast.success("Sign-in settings saved")
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Application</CardTitle>

            <CardDescription>
              How this admin introduces itself to people signing in.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ApplicationNameField
              value={draft.appName}
              onChange={(appName) => update({ appName })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sign-in methods</CardTitle>

            <CardDescription>
              The ways people can sign in. Keep at least one on.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            <MethodSection label="Social accounts">
              {providers.map((provider) => (
                <ProviderRow
                  key={provider.id}
                  provider={provider}
                  enabled={draft.enabledProviders.includes(provider.id)}
                  onEnabledChange={(on) => setProviderEnabled(provider.id, on)}
                  onProviderChange={replaceProvider}
                />
              ))}
            </MethodSection>

            <MethodSection label="Email and password">
              {EMAIL_METHODS.map(({ key, title, description, icon: Icon }) => (
                <MethodSwitch
                  key={key}
                  id={`method-${key}`}
                  icon={<Icon aria-hidden="true" />}
                  title={title}
                  description={description}
                  checked={draft[key]}
                  onCheckedChange={(on) => update({ [key]: on })}
                />
              ))}
            </MethodSection>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sign-ups</CardTitle>

            <CardDescription>
              Who can create an account. People who already have one can always
              sign in.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            <SignUpModeField
              value={draft.signUpMode}
              onValueChange={(signUpMode) => update({ signUpMode })}
            />

            {draft.signUpMode === "RESTRICTED" && (
              <AllowlistEditor
                entries={draft.allowlist}
                onChange={(allowlist) => update({ allowlist })}
              />
            )}
          </CardContent>
        </Card>

        <FormError
          message={
            anyMethodOn ? error : "Turn on at least one sign-in method to save."
          }
        />

        <div className="flex items-center justify-end gap-2">
          {dirty && (
            <p className="mr-auto text-sm text-muted-foreground">
              Unsaved changes
            </p>
          )}

          <Button
            type="button"
            variant="ghost"
            disabled={!dirty || pending}
            onClick={() => {
              setDraft(saved)
              setError(null)
            }}
          >
            Discard
          </Button>

          <Button
            type="submit"
            disabled={!dirty || !anyMethodOn || !nameOk || pending}
          >
            {pending && <Spinner aria-hidden="true" />}
            Save changes
          </Button>
        </div>
      </form>

      {/* Outside the form: the preview holds the sign-in panel's own <form>. */}
      <aside className="xl:sticky xl:top-6" aria-label="Preview">
        <SignInPreview settings={preview} />
      </aside>
    </div>
  )
}

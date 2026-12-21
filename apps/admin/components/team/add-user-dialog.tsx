"use client"

import { Copy, RefreshCw, UserPlus } from "lucide-react"
import { useRouter } from "next/navigation"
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
import { api } from "@/lib/api"
import { randomPassword } from "@/lib/random-password"

/** Adds an account with a temporary password, generated or typed; it's changed at first sign-in. */
export function AddUserDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email")).trim()
    setPending(true)
    setError(null)
    try {
      const { data, error } = await api.user.create({
        name: String(form.get("name")).trim(),
        email,
        password,
      })
      if (!data) {
        const value = error?.value as { message?: string } | undefined
        setError(value?.message ?? "Couldn't add the account. Try again.")
        return
      }
      setOpen(false)
      toast.success(`${email} added`, {
        description:
          "Give them the password: they choose their own when they first sign in.",
      })
      router.refresh()
    } catch {
      setError("Can't reach the server. Check your connection and try again.")
    } finally {
      setPending(false)
    }
  }

  async function copyPassword() {
    await navigator.clipboard.writeText(password)
    toast.success("Password copied")
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setError(null)
        // A fresh password each time the dialog opens.
        if (next) setPassword(randomPassword())
      }}
    >
      <DialogTrigger render={<Button />}>
        <UserPlus aria-hidden="true" />
        Add user
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Add user</DialogTitle>

            <DialogDescription>
              They sign in with this email and the temporary password, then
              choose their own.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="user-name">Name</FieldLabel>

              <Input
                id="user-name"
                name="name"
                autoComplete="off"
                maxLength={80}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="user-email">Email</FieldLabel>

              <Input
                id="user-email"
                name="email"
                type="email"
                autoComplete="off"
                maxLength={254}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="user-password">
                Temporary password
              </FieldLabel>

              <div className="flex gap-2">
                <Input
                  id="user-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  minLength={8}
                  maxLength={128}
                  required
                />

                <TooltipAction label="Generate another">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Generate another password"
                    onClick={() => setPassword(randomPassword())}
                  >
                    <RefreshCw aria-hidden="true" />
                  </Button>
                </TooltipAction>

                <TooltipAction label="Copy">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copy password"
                    disabled={!password}
                    onClick={copyPassword}
                  >
                    <Copy aria-hidden="true" />
                  </Button>
                </TooltipAction>
              </div>

              <FieldDescription>
                Copy it now: it isn&apos;t shown again. At least 8 characters.
              </FieldDescription>
            </Field>

            <FormError message={error} />
          </FieldGroup>

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>

            <Button type="submit" disabled={pending}>
              {pending && <Spinner aria-hidden="true" />}
              Add user
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

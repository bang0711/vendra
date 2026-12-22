"use client"

import { Check } from "lucide-react"
import { useState } from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Badge } from "@workspace/ui/components/reui/badge"
import {
  Stepper,
  StepperContent,
  StepperPanel,
} from "@workspace/ui/components/reui/stepper"
import { ScrollArea } from "@workspace/ui/components/scroll-area"
import {
  freshDraft,
  type StorageDraft,
} from "@workspace/ui/lib/storage-providers"

import { MAILPIT_PORT } from "@/config/email-modes"
import { STEPS } from "@/config/install-steps"
import type { Addresses, Database, Owner, Smtp } from "@/lib/install-types"

import { AddressesStep } from "./addresses-step"
import { DatabaseStep } from "./database-step"
import { EmailStep } from "./email-step"
import { InstallStep } from "./install-step"
import { OwnerStep } from "./owner-step"
import { StorageStep } from "./storage-step"
import { WizardNav } from "./wizard-nav"

/** Addresses, database, storage, email and owner account, then Install; the steps run down the
 * left from md up. */
export function InstallWizard({
  defaults,
}: {
  defaults: Omit<Addresses, "storefront">
}) {
  const [step, setStep] = useState(1)
  const [locked, setLocked] = useState(false)
  const [addresses, setAddresses] = useState<Addresses>({
    ...defaults,
    storefront: true,
  })
  const [database, setDatabase] = useState<Database>({
    external: false,
    url: "",
  })
  const [storage, setStorage] = useState<StorageDraft>(() =>
    freshDraft("rustfs")
  )
  const [smtp, setSmtp] = useState<Smtp>({
    mode: "off",
    host: "",
    port: "587",
    user: "",
    pass: "",
    from: "",
    inboxPort: String(MAILPIT_PORT),
  })
  const [owner, setOwner] = useState<Owner>({ email: "", password: "" })

  return (
    // From md up the card fits the screen under the logo (main's padding, the logo, the gap) and
    // only the step's form scrolls.
    <Card className="w-full max-w-2xl md:max-h-[calc(100svh-8.75rem)] md:max-w-4xl">
      <CardHeader>
        <CardTitle>Install Vendra</CardTitle>

        <CardDescription>
          A few answers, then this sets up and starts every service on this
          server.
        </CardDescription>

        <CardAction>
          <Badge variant="outline">{`Step ${step} of ${STEPS.length}`}</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-col">
        <Stepper
          value={step}
          onValueChange={setStep}
          orientation="vertical"
          indicators={{
            completed: <Check aria-hidden="true" className="size-3.5" />,
          }}
          className="flex min-h-0 gap-10"
        >
          <aside className="hidden w-64 shrink-0 self-start border-r pr-6 md:block">
            <WizardNav step={step} locked={locked} />
          </aside>

          {/* A new scroll area per step, so each opens at its top. flex-col lets the viewport
              shrink to the card and scroll; p-1 keeps focus rings unclipped, pr-4 leaves the scrollbar
              its own gutter. */}
          <ScrollArea key={step} className="-m-1 flex min-w-0 flex-1 flex-col">
            <StepperPanel className="p-1 pr-4">
              <StepperContent value={1}>
                <AddressesStep
                  value={addresses}
                  onChange={setAddresses}
                  onNext={() => setStep(2)}
                />
              </StepperContent>

              <StepperContent value={2}>
                <DatabaseStep
                  value={database}
                  onChange={setDatabase}
                  onBack={() => setStep(1)}
                  onNext={() => setStep(3)}
                />
              </StepperContent>

              <StepperContent value={3}>
                <StorageStep
                  value={storage}
                  onChange={setStorage}
                  onBack={() => setStep(2)}
                  onNext={() => setStep(4)}
                />
              </StepperContent>

              <StepperContent value={4}>
                <EmailStep
                  value={smtp}
                  onChange={setSmtp}
                  onBack={() => setStep(3)}
                  onNext={() => setStep(5)}
                />
              </StepperContent>

              <StepperContent value={5}>
                <OwnerStep
                  value={owner}
                  onChange={setOwner}
                  onBack={() => setStep(4)}
                  onNext={() => setStep(6)}
                />
              </StepperContent>

              <StepperContent value={6}>
                <InstallStep
                  addresses={addresses}
                  database={database}
                  storage={storage}
                  smtp={smtp}
                  owner={owner}
                  onBack={() => setStep(5)}
                  onStarted={() => setLocked(true)}
                  onFailed={() => setLocked(false)}
                />
              </StepperContent>
            </StepperPanel>
          </ScrollArea>
        </Stepper>
      </CardContent>
    </Card>
  )
}

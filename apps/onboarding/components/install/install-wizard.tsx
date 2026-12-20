"use client"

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

import { MAILPIT_PORT } from "@/config/email-modes"
import { STEPS } from "@/config/install-steps"
import type { Addresses, Database, Owner, Smtp } from "@/lib/install-types"

import { AddressesStep } from "./addresses-step"
import { DatabaseStep } from "./database-step"
import { EmailStep } from "./email-step"
import { InstallStep } from "./install-step"
import { OwnerStep } from "./owner-step"
import { WizardNav } from "./wizard-nav"

/** Addresses, database, email and owner account, then Install. */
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
    <Card className="w-full max-w-2xl">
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

      <CardContent>
        <Stepper
          value={step}
          onValueChange={setStep}
          className="flex flex-col gap-8"
        >
          <WizardNav step={step} locked={locked} />

          <StepperPanel>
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
              <EmailStep
                value={smtp}
                onChange={setSmtp}
                onBack={() => setStep(2)}
                onNext={() => setStep(4)}
              />
            </StepperContent>

            <StepperContent value={4}>
              <OwnerStep
                value={owner}
                onChange={setOwner}
                onBack={() => setStep(3)}
                onNext={() => setStep(5)}
              />
            </StepperContent>

            <StepperContent value={5}>
              <InstallStep
                addresses={addresses}
                database={database}
                smtp={smtp}
                owner={owner}
                onBack={() => setStep(4)}
                onStarted={() => setLocked(true)}
                onFailed={() => setLocked(false)}
              />
            </StepperContent>
          </StepperPanel>
        </Stepper>
      </CardContent>
    </Card>
  )
}

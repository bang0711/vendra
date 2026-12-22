"use client"

import { CircleAlert, CircleCheck } from "lucide-react"
import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/reui/alert"
import { Spinner } from "@workspace/ui/components/spinner"

import type { TestResult } from "@/lib/install-types"

/** A Test connection button that runs `test`, with the result below. Give it a `key` that changes
 * with the settings tested, so edited settings clear the old result. */
export function ConnectionTest({
  test: run,
  disabled,
}: {
  test: () => Promise<TestResult>
  disabled?: boolean
}) {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<TestResult | null>(null)

  async function test() {
    setPending(true)
    setResult(
      await run().catch((): TestResult => ({
        ok: false,
        error: "Lost the connection to the installer.",
      }))
    )
    setPending(false)
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={pending || disabled}
        onClick={test}
      >
        {pending && <Spinner aria-hidden="true" />}
        Test connection
      </Button>

      {result?.ok && (
        <Alert variant="success" role="status">
          <CircleCheck aria-hidden="true" />

          <AlertDescription>{result.detail}</AlertDescription>
        </Alert>
      )}

      {result && !result.ok && (
        <Alert variant="destructive" role="alert">
          <CircleAlert aria-hidden="true" />

          <AlertTitle>Couldn&apos;t connect</AlertTitle>

          <AlertDescription>
            <pre className="font-mono text-xs whitespace-pre-wrap">
              {result.error}
            </pre>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

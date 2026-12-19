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

import { testDatabase } from "@/app/actions"
import type { TestResult } from "@/lib/install-types"

/** Test connection for a database URL, with the result below. Give it `key={url}`, so an
 * edited URL clears the old result. */
export function ConnectionTest({ url }: { url: string }) {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<TestResult | null>(null)

  async function test() {
    setPending(true)
    setResult(
      await testDatabase(url).catch((): TestResult => ({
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
        disabled={pending || !url.trim()}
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

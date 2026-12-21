"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { TooltipAction } from "@workspace/ui/components/tooltip-action"

/** A shell command to run elsewhere, read-only, with a copy button. */
export function CommandBlock({
  command,
  label,
}: {
  command: string
  label: string
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(command)
    setCopied(true)
    toast.success("Command copied")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <InputGroup>
      <InputGroupInput
        value={command}
        readOnly
        aria-label={label}
        className="font-mono text-xs"
      />

      <InputGroupAddon align="inline-end">
        <TooltipAction label="Copy">
          <InputGroupButton
            size="icon-xs"
            aria-label="Copy command"
            onClick={copy}
          >
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
          </InputGroupButton>
        </TooltipAction>
      </InputGroupAddon>
    </InputGroup>
  )
}

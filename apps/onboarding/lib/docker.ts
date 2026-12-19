import "server-only"

import { spawn } from "node:child_process"

/**
 * Runs `docker <args>` in `cwd`, optionally writing `stdin` and adding `env` to the docker
 * CLI's environment. Resolves with the exit code and the combined output; never rejects.
 */
export function docker(
  args: string[],
  {
    cwd,
    stdin,
    env,
    timeoutMs,
  }: {
    cwd: string
    stdin?: string
    env?: Record<string, string>
    timeoutMs: number
  }
): Promise<{ code: number; output: string }> {
  return new Promise((resolve) => {
    const child = spawn("docker", args, {
      cwd,
      env: { ...process.env, ...env },
      timeout: timeoutMs,
    })
    let output = ""
    child.stdout.on("data", (chunk) => (output += chunk))
    child.stderr.on("data", (chunk) => (output += chunk))
    child.on("error", (error) => resolve({ code: 1, output: error.message }))
    child.on("close", (code) => resolve({ code: code ?? 1, output }))
    child.stdin.end(stdin)
  })
}

/** The end of a command's output: enough to show what failed. */
export const tail = (output: string, lines = 12) =>
  output.trim().split("\n").slice(-lines).join("\n")

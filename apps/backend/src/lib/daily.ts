const DAY_MS = 24 * 60 * 60 * 1000

/** Runs a cleanup now, then once a day; a failure is logged and the next day tries again. */
export function daily(label: string, task: () => Promise<unknown>) {
  const run = () =>
    task().catch((error) => console.error(`[${label}] cleanup failed`, error))
  void run()
  setInterval(run, DAY_MS).unref()
}

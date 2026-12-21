/** "45s", "3m 20s", "2h 5m": how long something took, for people. */
export function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000)
  if (seconds < 1) return "under 1s"
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

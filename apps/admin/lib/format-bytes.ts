const UNITS = ["B", "KB", "MB", "GB", "TB"]

/** 1536 -> "1.5 KB". */
export function formatBytes(bytes: number) {
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toLocaleString("en", { maximumFractionDigits: 1 })} ${UNITS[unit]}`
}

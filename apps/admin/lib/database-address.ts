/** "host:port / name" of a database URL, without its user or password; the raw text if it
 * isn't a URL. */
export function databaseAddress(url: string) {
  try {
    const { host, pathname } = new URL(url.trim())
    return `${host}${pathname === "/" ? "" : ` / ${pathname.slice(1)}`}`
  } catch {
    return "the new database"
  }
}

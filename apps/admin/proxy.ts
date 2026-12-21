import { getSessionCookie } from "better-auth/cookies"
import { NextResponse, type NextRequest } from "next/server"

const PUBLIC_PATHS = ["/sign-in"]

// Optimistic check: only whether a session cookie exists, no network call. The real check is
// `getUser()` (backend) in the dashboard layout. Signed-in visitors on the auth pages are sent
// home by those pages, not here: a stale cookie would otherwise bounce between the two.
export default function proxy(request: NextRequest) {
  if (PUBLIC_PATHS.includes(request.nextUrl.pathname))
    return NextResponse.next()
  if (getSessionCookie(request)) return NextResponse.next()
  return NextResponse.redirect(new URL("/sign-in", request.url))
}

export const config = {
  // Skip Next's assets, the tab icons and the public provider logos (public/brands).
  matcher: [
    "/((?!_next/static|_next/image|icon.svg|apple-icon.png|brands/).*)",
  ],
}

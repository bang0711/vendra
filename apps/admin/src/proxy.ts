import { NextResponse, type NextRequest } from "next/server"
import { isAdmin } from "@/lib/auth"

export function proxy(request: NextRequest) {
  if (isAdmin(request.headers.get("authorization"))) return NextResponse.next()
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Vendra studio"' },
  })
}

export const config = { matcher: ["/admin", "/admin/:path*"] }

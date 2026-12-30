import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, isValidSession } from "./app/lib/session";

/** Runs on the server before a matching page is sent: no valid session, no page. */
export function proxy(request: NextRequest) {
  if (isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };

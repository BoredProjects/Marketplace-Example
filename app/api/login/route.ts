import { NextResponse } from "next/server";
import { SESSION_COOKIE, createSession } from "../../lib/session";

const HOSTED_API = "https://be-market-place-production.up.railway.app";

/** The login API's address. A blank or malformed setting is ignored, so it can't take sign-in down. */
function apiUrl(): string {
  const settings = [process.env.LOGIN_API_URL, process.env.NEXT_PUBLIC_API_URL];
  return settings.find((url) => url && /^https?:\/\//.test(url) && URL.canParse(url)) ?? HOSTED_API;
}

/** Checks the login with the Express API, then starts a session that proxy.ts accepts. */
export async function POST(request: Request) {
  try {
    const upstream = await fetch(new URL("/api/attemptLogin", apiUrl()), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
      signal: AbortSignal.timeout(10_000),
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: data.error }, { status: upstream.status });

    const response = NextResponse.json({ message: "Login successful." });
    // No maxAge: the browser drops the cookie when it closes. The token itself also expires.
    response.cookies.set(SESSION_COOKIE, createSession(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    return response;
  } catch (err) {
    console.error("Login failed:", err);
    return NextResponse.json({ error: "Sign-in is unavailable right now. Please try again." }, { status: 502 });
  }
}

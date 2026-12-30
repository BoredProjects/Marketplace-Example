import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "session";
const SESSION_HOURS = 8;

function sign(value: string): string {
  // Outside production a fixed key keeps local setup simple. In production a missing
  // key is an error, because anyone could forge a session signed with a published one.
  const secret = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "local-development-only");
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return createHmac("sha256", secret).update(value).digest("base64url");
}

/** A session is its expiry time plus a signature, so it can be checked without a database. */
export function createSession(now = Date.now()): string {
  const expires = String(now + SESSION_HOURS * 60 * 60 * 1000);
  return `${expires}.${sign(expires)}`;
}

export function isValidSession(token: string | undefined, now = Date.now()): boolean {
  const [expires, signature, ...rest] = token?.split(".") ?? [];
  if (!expires || !signature || rest.length > 0) return false;
  const actual = Buffer.from(signature);
  const expected = Buffer.from(sign(expires));
  return actual.length === expected.length && timingSafeEqual(actual, expected) && Number(expires) > now;
}

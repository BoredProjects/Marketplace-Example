// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./app/api/login/route";
import { SESSION_COOKIE, createSession, isValidSession } from "./app/lib/session";
import { proxy } from "./proxy";

beforeEach(() => vi.stubEnv("SESSION_SECRET", "test-secret"));
afterEach(() => vi.unstubAllEnvs());

const HOUR = 60 * 60 * 1000;
const visit = (path: string, session?: string) =>
  proxy(new NextRequest(`https://shop.example${path}`, { headers: session ? { cookie: `${SESSION_COOKIE}=${session}` } : {} }));
const login = () => POST(new Request("https://shop.example/api/login", { method: "POST", body: '{"username":"User","password":"User"}' }));

describe("session", () => {
  it("is valid until it expires", () => {
    const token = createSession(0);
    expect(isValidSession(token, 8 * HOUR - 1)).toBe(true);
    expect(isValidSession(token, 8 * HOUR)).toBe(false);
  });

  it("rejects anything altered, malformed or signed with another key", () => {
    const token = createSession();
    const [expires, signature] = token.split(".");
    for (const bad of [undefined, "", "true", expires, `${expires}.`, `${Number(expires) + HOUR}.${signature}`, `${expires}.${signature}x`, `${token}.x`]) {
      expect(isValidSession(bad), String(bad)).toBe(false);
    }
    vi.stubEnv("SESSION_SECRET", "another-secret");
    expect(isValidSession(token)).toBe(false);
  });

  it("refuses to run in production without a secret", () => {
    vi.stubEnv("SESSION_SECRET", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(() => createSession()).toThrow("SESSION_SECRET");
  });
});

describe("proxy", () => {
  it.each(["/dashboard", "/admin", "/admin?tab=orders"])("sends a visitor without a session from %s to the login page", (path) => {
    for (const session of [undefined, "forged.token"]) {
      const response = visit(path, session);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("https://shop.example/");
    }
  });

  it("lets a signed-in visitor through", () => {
    expect(visit("/dashboard", createSession()).headers.get("location")).toBeNull();
  });
});

describe("POST /api/login", () => {
  it("sets a session cookie that scripts can't read and the proxy accepts", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ message: "ok" })));
    const response = await login();
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(visit("/dashboard", response.cookies.get(SESSION_COOKIE)!.value).headers.get("location")).toBeNull();
  });

  it.each([
    ["http://localhost:3001", "http://localhost:3001/api/attemptLogin"],
    ["", "https://be-market-place-production.up.railway.app/api/attemptLogin"],
    ["be-market-place.example", "https://be-market-place-production.up.railway.app/api/attemptLogin"],
  ])("with LOGIN_API_URL set to '%s' it calls %s", async (setting, expected) => {
    vi.stubEnv("LOGIN_API_URL", setting);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ message: "ok" }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await login()).status).toBe(200);
    expect(String(fetchMock.mock.calls[0][0])).toBe(expected);
  });

  it("passes on a refused login without a cookie", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "Invalid username or password." }, { status: 401 })));
    const response = await login();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Invalid username or password." });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("gives no cookie when the login API is down", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    const response = await login();
    expect(response.status).toBe(502);
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});

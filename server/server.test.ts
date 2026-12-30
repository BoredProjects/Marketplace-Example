// @vitest-environment node
import { createRequire } from "node:module";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// The real Express app on a spare port, with only the database query faked.
const serverRequire = createRequire(import.meta.url);
const { Pool } = serverRequire("pg");
const bcrypt = serverRequire("bcrypt");
const hashed: string = bcrypt.hashSync("secret", 4);
const query = vi.fn();
let server: http.Server;
let url: string;

beforeAll(async () => {
  Pool.prototype.query = query;
  vi.stubEnv("PORT", "0");
  // server.ts starts listening on import and doesn't export the server, so catch it here.
  const listen = vi.spyOn(http.Server.prototype, "listen");
  await import("./server");
  server = listen.mock.contexts[0] as http.Server;
  if (!server.listening) await new Promise((resolve) => server.once("listening", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/attemptLogin`;
});

afterAll(() => {
  server?.close();
  delete Pool.prototype.query;
  vi.unstubAllEnvs();
});

beforeEach(() => {
  query.mockReset();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const login = (body: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

describe("POST /api/attemptLogin", () => {
  it("logs in with the right password and never returns it", async () => {
    query.mockResolvedValue({ rows: [{ id: 1, username: "User", password: hashed }] });
    const res = await login({ username: "User", password: "secret" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ message: "Login successful.", user: { id: 1, username: "User" } });
  });

  it("accepts hashes made by PostgreSQL's pgcrypto, which use the $2a$ prefix", async () => {
    query.mockResolvedValue({ rows: [{ id: 1, username: "User", password: hashed.replace("$2b$", "$2a$") }] });
    expect((await login({ username: "User", password: "secret" })).status).toBe(200);
  });

  it("refuses a password that is stored unhashed, and a hash typed in as the password", async () => {
    query.mockResolvedValueOnce({ rows: [{ id: 1, username: "User", password: "secret" }] });
    expect((await login({ username: "User", password: "secret" })).status).toBe(401);
    query.mockResolvedValueOnce({ rows: [{ id: 1, username: "User", password: hashed }] });
    expect((await login({ username: "User", password: hashed })).status).toBe(401);
  });

  it("passes the username as a query parameter, not in the SQL", async () => {
    query.mockResolvedValue({ rows: [] });
    const username = "' OR 1=1 --";
    await login({ username, password: "x" });
    const [sql, params] = query.mock.calls[0];
    expect(sql).not.toContain(username);
    expect(params).toEqual([username]);
  });

  it("gives the same answer for a wrong password and an unknown user", async () => {
    query.mockResolvedValueOnce({ rows: [{ id: 1, username: "User", password: hashed }] });
    const wrongPassword = await login({ username: "User", password: "nope" });
    query.mockResolvedValueOnce({ rows: [] });
    const unknownUser = await login({ username: "Ghost", password: "nope" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownUser.status).toBe(401);
    expect(await wrongPassword.json()).toEqual(await unknownUser.json());
  });

  it("rejects missing fields without touching the database", async () => {
    for (const body of [{}, { username: "User" }, { password: "x" }, { username: "", password: "" }, { username: "User", password: 1 }]) {
      expect((await login(body)).status).toBe(400);
    }
    expect(query).not.toHaveBeenCalled();
  });

  it("hides database error details", async () => {
    query.mockRejectedValue(new Error("connection to 10.0.0.1 refused"));
    const res = await login({ username: "User", password: "x" });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Database error" });
  });

  // Known bug: Express 5 leaves req.body undefined without a JSON body, so reading it throws a 500.
  // it.fails goes red once this is fixed; change it to a plain it() then.
  it.fails("answers 400 to a request with no body", async () => {
    expect((await fetch(url, { method: "POST" })).status).toBe(400);
  });
});

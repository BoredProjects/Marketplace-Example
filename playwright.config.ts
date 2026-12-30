import { defineConfig } from "@playwright/test";

const SITE = "http://localhost:3100";
const LOGIN_API = "http://localhost:3101";

// Runs the production build in a real browser. The login API is a stand-in, so tests
// never touch the live site or need a database.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: SITE,
    // Set E2E_BROWSER to "msedge" or "chrome" to use an installed browser instead of Playwright's.
    channel: process.env.E2E_BROWSER,
    viewport: { width: 1280, height: 800 },
    trace: "retain-on-failure",
  },
  webServer: [
    { command: "node e2e/fake-login-api.mjs", url: LOGIN_API, env: { PORT: "3101" }, reuseExistingServer: !process.env.CI },
    {
      // CI has already built the site.
      command: `${process.env.CI ? "" : "npm run build && "}npm start -- -p 3100`,
      url: SITE,
      timeout: 180_000,
      env: { LOGIN_API_URL: LOGIN_API, SESSION_SECRET: "end-to-end-tests-only" },
      reuseExistingServer: !process.env.CI,
    },
  ],
});

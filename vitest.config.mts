import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Browser tests in e2e/ are run by Playwright.
    exclude: [...configDefaults.exclude, "e2e/**"],
    // server/server.test.ts opts out of this with a "@vitest-environment node" comment.
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    restoreMocks: true,
    unstubGlobals: true,
  },
});

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // server/server.test.ts opts out of this with a "@vitest-environment node" comment.
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    restoreMocks: true,
    unstubGlobals: true,
  },
});

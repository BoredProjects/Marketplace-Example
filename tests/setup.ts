import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { resetNavigation } from "./navigation";

// Pages use the Next.js router, which only exists inside a running Next app.
vi.mock("next/navigation", () => import("./navigation"));

afterEach(() => {
  // server.test.ts runs without a DOM.
  if (typeof window === "undefined") return;
  cleanup();
  localStorage.clear();
  resetNavigation();
});

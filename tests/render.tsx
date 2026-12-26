import { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MarketplaceProvider } from "../app/MarketplaceContext";
import { DemoState, STORAGE_KEY, initialDemoState } from "../app/lib/store";

/** Render inside the marketplace store and return a simulated user. */
export function renderApp(ui: ReactElement) {
  const user = userEvent.setup();
  return { user, ...render(<MarketplaceProvider>{ui}</MarketplaceProvider>) };
}

/** Put demo data in localStorage before rendering, as if left by an earlier visit. */
export function seedState(overrides: Partial<DemoState>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...initialDemoState, ...overrides }));
}

export function savedState(): DemoState {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)!);
}

export const dialog = (name: string | RegExp) => screen.getByRole("dialog", { name });

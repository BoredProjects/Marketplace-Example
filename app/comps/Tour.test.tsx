import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentUrl } from "../../tests/navigation";
import { TOUR_STEPS, TourProvider } from "../Tourcontext";
import TourOverlay from "./Touroverlay";
import TourTrigger from "./Tourtrigger";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({}));
  vi.stubGlobal("fetch", fetchMock);
});

async function startTour() {
  render(<TourProvider><TourOverlay /><TourTrigger /></TourProvider>);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /tour/i }));
  return user;
}

const PATHS = {
  "login": "/",
  "dashboard": "/dashboard",
  "admin-dashboard": "/admin?tab=inventory",
  "admin-vendors": "/admin?tab=vendors",
  "admin-orders": "/admin?tab=orders",
};

describe("guided tour", () => {
  it("walks through every step on the right page, then finishes", async () => {
    const user = await startTour();
    for (const [i, step] of TOUR_STEPS.entries()) {
      expect(screen.getByRole("dialog", { name: step.title })).toHaveTextContent(`${i + 1} / ${TOUR_STEPS.length}`);
      await vi.waitFor(() => expect(currentUrl()).toBe(PATHS[step.page]));
      await user.click(screen.getByRole("button", { name: /next|finish/i }));
    }
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tour/i })).toBeInTheDocument();
    // Signed in once, on the way out of the login page.
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("ends on the login page if signing in fails", async () => {
    fetchMock.mockImplementation(async () => Response.json({ error: "No" }, { status: 401 }));
    const user = await startTour();
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /next/i }));
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(currentUrl()).toBe("/");
  });

  it("goes back a step, but not from the first", async () => {
    const user = await startTour();
    expect(screen.queryByRole("button", { name: /back/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByRole("dialog", { name: TOUR_STEPS[0].title })).toBeInTheDocument();
  });

  it("can be ended early and restarts from the beginning", async () => {
    const user = await startTour();
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: "End tour" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /tour/i }));
    expect(screen.getByRole("dialog", { name: TOUR_STEPS[0].title })).toBeInTheDocument();
  });
});

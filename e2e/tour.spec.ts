import { expect, test } from "@playwright/test";
import { TOUR_STEPS } from "../app/Tourcontext";

test("the guided tour runs from the login page to the last step", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /tour/i }).click();
  for (const step of TOUR_STEPS) {
    await expect(page.getByRole("dialog", { name: step.title })).toBeVisible();
    // Steps about one part of the page should highlight it once that page has loaded.
    if (step.elementId) {
      await expect(page.locator(`#${step.elementId}`)).toBeVisible();
      await expect(page.locator(".tour-spotlight")).toBeVisible();
    }
    await page.locator(".tour-btn--next").click();
  }
  await expect(page.locator(".tour-tooltip")).toHaveCount(0);
  await expect(page).toHaveURL("/admin?tab=orders");
});

import { Page, expect } from "@playwright/test";

export async function signIn(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /^sign in/i }).click();
  await expect(page).toHaveURL("/dashboard");
}

export const product = (page: Page, name: string) => page.getByRole("button", { name: new RegExp(`^${name}, \\$`) });

/** A row in one of the admin lists. */
export const row = (page: Page, text: string) => page.locator(".admin-item-row").filter({ hasText: text });

export const statCard = (page: Page, label: string) =>
  page.locator(".stat-card").filter({ hasText: label }).locator(".stat-card__value");

export async function addToCart(page: Page, name: string, times = 1) {
  await product(page, name).click();
  const dialog = page.getByRole("dialog", { name });
  for (let i = 0; i < times; i++) await dialog.getByRole("button", { name: "Add to cart" }).click();
  await dialog.getByRole("button", { name: "Close" }).click();
}

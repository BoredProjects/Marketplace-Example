import { expect, test } from "@playwright/test";
import { addToCart, product, row, signIn } from "./helpers";

test.beforeEach(({ page }) => signIn(page));

test("filters by one or more categories", async ({ page }) => {
  const cards = page.locator(".item-card");
  await expect(cards).toHaveCount(21);
  await page.getByRole("button", { name: "Audio" }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "Kitchen" }).click();
  await expect(cards).toHaveCount(3);
  await page.getByRole("button", { name: "Audio" }).click();
  await page.getByRole("button", { name: "Kitchen" }).click();
  await expect(cards).toHaveCount(21);
});

test("adding to the cart takes stock, and stops when it runs out", async ({ page }) => {
  await product(page, "Standing Desk").click();
  const dialog = page.getByRole("dialog", { name: "Standing Desk" });
  for (let i = 0; i < 3; i++) await dialog.getByRole("button", { name: "Add to cart" }).click();
  await expect(dialog.getByRole("button", { name: "Out of stock" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(product(page, "Standing Desk")).toContainText("Out of stock");
  await expect(page.getByRole("button", { name: "View Cart (3)" })).toBeVisible();
});

test("removing from the cart puts stock back", async ({ page }) => {
  await addToCart(page, "Desk Lamp");
  await expect(product(page, "Desk Lamp")).toContainText("10 left");
  await page.getByRole("button", { name: "View Cart (1)" }).click();
  await page.getByRole("button", { name: "Remove one Desk Lamp" }).click();
  await expect(page.getByText("No items in your cart yet.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(product(page, "Desk Lamp")).toContainText("11 left");
});

test("checks out, and the order reaches the admin area and survives a reload", async ({ page }) => {
  await addToCart(page, "Ergonomic Chair");
  await addToCart(page, "Laptop Stand", 2);
  await page.getByRole("button", { name: "View Cart (3)" }).click();
  await expect(page.locator(".cart__total")).toHaveText("$368.98");
  await page.getByRole("button", { name: /proceed to checkout/i }).click();

  // Both details are checked before the order goes through.
  const placeOrder = page.getByRole("button", { name: "Place order" });
  const error = page.locator(".checkout-form__error");
  await placeOrder.click();
  await expect(error).toHaveText("Please enter your name.");
  await page.getByLabel("Full name").fill("Jane Smith");
  await page.getByLabel("Email address").fill("not-an-email");
  await placeOrder.click();
  await expect(error).toHaveText("Please enter a valid email.");
  await page.getByLabel("Email address").fill("jane@example.com");
  await placeOrder.click();

  await expect(page.getByRole("heading", { name: "Order placed!" })).toBeVisible();
  await page.getByRole("button", { name: "Continue shopping" }).click();
  await expect(page.getByRole("button", { name: "View Cart (0)" })).toBeVisible();

  await page.getByRole("button", { name: "Admin Dashboard" }).click();
  await page.getByRole("tab", { name: /orders/i }).click();
  await expect(page).toHaveURL("/admin?tab=orders");
  await page.reload();
  const order = row(page, "Jane Smith");
  for (const text of ["jane@example.com", "Ergonomic Chair ×1", "Laptop Stand ×2", "$368.98"]) {
    await expect(order).toContainText(text);
  }
});

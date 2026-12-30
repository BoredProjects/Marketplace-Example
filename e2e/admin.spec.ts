import { expect, test } from "@playwright/test";
import { product, row, signIn, statCard } from "./helpers";

test.beforeEach(async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Admin Dashboard" }).click();
  await expect(page).toHaveURL("/admin");
});

test("searches inventory by name or category", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search inventory" });
  await search.fill("kitchen");
  await expect(page.locator(".admin-item-row")).toHaveCount(2);
  await search.fill("zzz");
  await expect(page.getByText("No items match “zzz”")).toBeVisible();
});

test("the low-stock limit changes which items are flagged", async ({ page }) => {
  await expect(statCard(page, "Low Stock Items")).toHaveText("10");
  await page.getByLabel("Limit").fill("3");
  await expect(statCard(page, "Low Stock Items")).toHaveText("1");
  await expect(page.locator(".stat-card__sub")).toHaveText("Standing Desk");
});

test("a new item appears in the shop and under its vendor", async ({ page }) => {
  await page.getByRole("button", { name: "+ Add item" }).click();
  const dialog = page.getByRole("dialog", { name: "Add new item" });
  await dialog.getByRole("button", { name: "Add item" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Please fill in all required fields.");

  await dialog.getByLabel("Name *").fill("Test Printer");
  await dialog.getByLabel("Category *").selectOption("Office");
  await dialog.getByLabel("Price *", { exact: true }).fill("$1,249.50");
  await dialog.getByLabel("Stock *").fill("4");
  await dialog.getByLabel("Vendor *").selectOption("TechDistro Inc");
  await dialog.getByLabel("Vendor price *").fill("900");
  await dialog.getByRole("button", { name: "Add item" }).click();
  await expect(dialog).toBeHidden();
  await expect(statCard(page, "Total Items")).toHaveText("22");

  await page.getByRole("tab", { name: "Vendor Info" }).click();
  await expect(row(page, "TechDistro Inc")).toContainText("Test Printer");
  await page.getByRole("button", { name: /back to marketplace/i }).click();
  await expect(product(page, "Test Printer")).toContainText("$1,249.50");
});

test("edits and deletes an item", async ({ page }) => {
  await row(page, "Desk Plant").click();
  await page.getByRole("button", { name: "Edit item" }).click();
  await page.getByLabel("Price *").fill("21.5");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog", { name: "Desk Plant" })).toContainText("$21.50");

  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(row(page, "Desk Plant")).toHaveCount(0);
  await page.getByRole("button", { name: /back to marketplace/i }).click();
  await expect(product(page, "Ergonomic Chair")).toBeVisible();
  await expect(product(page, "Desk Plant")).toHaveCount(0);
});

test("adds a vendor, then edits it", async ({ page }) => {
  await page.getByRole("tab", { name: "Vendor Info" }).click();
  await page.getByRole("button", { name: "+ Add vendor" }).click();
  await page.getByLabel("Company name *").fill("Test Supplies");
  await page.getByLabel("Contact name *").fill("Bo Lee");
  await page.getByLabel("Contact email *").fill("bo@example.com");
  await page.getByLabel("Phone *").fill("555-010-0099");
  await page.getByRole("button", { name: "Add vendor", exact: true }).click();
  await expect(row(page, "Test Supplies")).toContainText("No items yet");

  await row(page, "Test Supplies").click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByLabel("Contact name").fill("Sam Lee");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: "Save & Close" }).click();
  await expect(row(page, "Test Supplies")).toContainText("Sam Lee");
});

test("fills the restock email with the chosen items", async ({ page }) => {
  await page.getByRole("tab", { name: "Vendor Info" }).click();
  await row(page, "TechDistro Inc").click();
  await page.getByLabel("Include Laptop Stand in the email").check();
  await page.getByLabel("Include USB-C Hub in the email").check();
  await expect(page.getByLabel("Preview, editable")).toHaveValue(/low on stock for Laptop Stand's and USB-C Hub's/);
});

test("resetting the demo restores the original data", async ({ page }) => {
  await row(page, "Desk Plant").click();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(statCard(page, "Total Items")).toHaveText("20");

  page.once("dialog", (d) => d.dismiss());
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await expect(statCard(page, "Total Items")).toHaveText("20");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await expect(statCard(page, "Total Items")).toHaveText("21");
});

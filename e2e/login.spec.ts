import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test.describe("without signing in", () => {
  for (const path of ["/dashboard", "/admin", "/admin?tab=vendors", "/admin?tab=orders"]) {
    test(`${path} goes to the login page`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL("/");
      await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    });
  }

  test("a made-up session cookie doesn't get in", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "session", value: "9999999999999.forged", url: baseURL }]);
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/");
  });

  test("the create account page explains sign-ups are off and links back", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Create one" }).click();
    await expect(page.getByRole("heading", { name: "Sign-ups are off" })).toBeVisible();
    await page.getByRole("link", { name: /back to sign in/i }).click();
    await expect(page).toHaveURL("/");
  });
});

test("the pre-filled demo login opens the shop and stays signed in", async ({ page, context }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Browse inventory" })).toBeVisible();

  const cookie = (await context.cookies()).find((c) => c.name === "session");
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });

  await page.reload();
  await expect(page).toHaveURL("/dashboard");
  await page.goto("/admin");
  await expect(page).toHaveURL("/admin");
});

test("a wrong password shows an error and doesn't sign in", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Password", { exact: true }).fill("wrong");
  await page.getByRole("button", { name: /^sign in/i }).click();
  await expect(page.locator(".login-error")).toHaveText("Invalid username or password.");
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/");
});

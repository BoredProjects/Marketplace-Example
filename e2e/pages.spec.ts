import { expect, test } from "@playwright/test";
import { addToCart, signIn } from "./helpers";

const PAGES = ["/", "/create-account", "/dashboard", "/admin", "/admin?tab=vendors", "/admin?tab=orders"];

test("link previews use a public image address", async ({ page }) => {
  await page.goto("/");
  for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
    await expect(page.locator(tag)).toHaveAttribute("content", /^https:\/\/(?!localhost).+\/opengraph-image/);
  }
});

for (const [name, viewport] of Object.entries({ phone: { width: 375, height: 700 }, desktop: { width: 1280, height: 800 } })) {
  test.describe(name, () => {
    test.use({ viewport });

    test("every page loads without errors or sideways scrolling", async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(e.message));
      page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
      await signIn(page);
      for (const path of PAGES) {
        await page.goto(path);
        await expect(page.locator("h1").first()).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
      }
      expect(problems).toEqual([]);
    });

    test("the cart and checkout can be used", async ({ page }) => {
      await signIn(page);
      await addToCart(page, "Desk Lamp");
      await page.getByRole("button", { name: "View Cart (1)" }).click();
      await page.getByRole("button", { name: /proceed to checkout/i }).click();
      await expect(page.getByRole("button", { name: "Place order" })).toBeInViewport();
    });
  });
}

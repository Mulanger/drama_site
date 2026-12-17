import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/videos",
  "/videos/test-video",
  "/archive",
  "/search",
  "/drama/test-creator-a-vs-test-creator-b",
  "/news/test-article-approved",
  "/following",
  "/account",
];

async function expectNoViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("route shells render and stay accessible", async ({ page }) => {
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Feuds" })).toHaveCount(0);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Latest" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Videos" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Archive" }).first()).toBeVisible();
  await expect(page.locator("body")).toContainText("receipts");
  await expectNoViolations(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Following" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Account" })).toBeVisible();
  await expectNoViolations(page);

  const revalidate = await page.request.post("/api/revalidate");
  expect(revalidate.status()).toBe(501);
});

test("homepage matches the shell snapshots", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page).toHaveScreenshot("home-1440.png", { fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page).toHaveScreenshot("home-390.png");
});

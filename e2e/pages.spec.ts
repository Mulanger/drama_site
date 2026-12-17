import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("homepage and hub match the desk at desktop and mobile", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("link", { name: "Feuds" })).toHaveCount(0);
  await expect(page.getByText("Test Creator A").first()).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expectNoViolations(page);
  await expect(page).toHaveScreenshot("home-1440.png", { fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoViolations(page);
  await expect(page).toHaveScreenshot("home-390.png");

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/drama/test-creator-a-vs-test-creator-b");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Test Creator A");
  await expectNoViolations(page);
  await expect(page).toHaveScreenshot("hub-1440.png", { fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoViolations(page);
  await expect(page).toHaveScreenshot("hub-390.png");
});

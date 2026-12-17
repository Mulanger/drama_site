import { expect, test, type Page } from "@playwright/test";

function overlaps(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) {
  return !(
    a.x + a.width <= b.x + 0.5 ||
    b.x + b.width <= a.x + 0.5 ||
    a.y + a.height <= b.y + 0.5 ||
    b.y + b.height <= a.y + 0.5
  );
}

async function expectChipsClear(page: Page) {
  const frames = page.locator("[data-video-frame]:visible");
  const count = await frames.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const frame = frames.nth(index);
    const chips = frame.locator("[data-chip]");
    const boxes = [];
    for (let chip = 0; chip < (await chips.count()); chip += 1) {
      const box = await chips.nth(chip).boundingBox();
      expect(box).not.toBeNull();
      boxes.push(box!);
    }
    for (let left = 0; left < boxes.length; left += 1) {
      for (let right = left + 1; right < boxes.length; right += 1) {
        expect(overlaps(boxes[left]!, boxes[right]!)).toBe(false);
      }
    }
  }
}

test("header label, VS, initials, and video chips stay readable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const alerts = page.locator("[data-alerts]:visible");
  await expect(alerts).toContainText("Get alerts");
  await expect(alerts).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(alerts).toHaveCSS("background-color", "rgb(18, 18, 18)");

  const vs = page.locator("[data-vs]").first();
  await expect(vs).toHaveText("VS");
  await expect(vs).toHaveCSS("color", "rgb(255, 255, 255)");
  const vsSize = await vs.evaluate((element) => getComputedStyle(element).fontSize);
  expect(Number.parseFloat(vsSize)).toBeGreaterThanOrEqual(14);

  const initial = page.locator("[data-monogram]").first();
  await expect(initial).toHaveText("A");
  const initialSize = await initial.evaluate((element) => getComputedStyle(element).fontSize);
  expect(Number.parseFloat(initialSize)).toBeGreaterThanOrEqual(200);
  await expectChipsClear(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("[data-vs]").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  const mobileInitial = await page
    .locator("[data-monogram]")
    .first()
    .evaluate((element) => getComputedStyle(element).fontSize);
  expect(Number.parseFloat(mobileInitial)).toBeGreaterThanOrEqual(160);
  await expectChipsClear(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/drama/test-creator-a-vs-test-creator-b");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-vs]").first()).toHaveText("VS");
  await expect(page.locator("[data-vs]").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  const hubInitial = await page
    .locator("[data-monogram]")
    .first()
    .evaluate((element) => getComputedStyle(element).fontSize);
  expect(Number.parseFloat(hubInitial)).toBeGreaterThanOrEqual(300);
  await expectChipsClear(page);
});

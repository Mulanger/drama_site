import { expect, test } from "@playwright/test";

const components = [
  "status-pills",
  "pair-pills",
  "matchup-hero",
  "video-frame",
  "heat-board",
  "timeline-event",
  "story-card",
  "article-row",
  "story-so-far",
  "poll",
  "follow-band",
  "header",
  "footer",
  "mobile-nav",
];

test("each component has a visual snapshot", async ({ page }) => {
  await page.goto("/dev/kit");
  await page.evaluate(() => document.fonts.ready);
  await page.setViewportSize({ width: 1100, height: 900 });
  for (const id of components) {
    const target = page.getByTestId(id);
    await target.scrollIntoViewIfNeeded();
    await expect(target).toHaveScreenshot(`${id}.png`);
  }
});
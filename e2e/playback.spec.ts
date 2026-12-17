import { expect, test } from "@playwright/test";

test("click and keyboard open the Twitch player without the rendered file", async ({ page }) => {
  const twitchHits: string[] = [];
  await page.route(/https?:\/\/(?:[\w.-]+\.)?twitch\.tv\//, async (route) => {
    twitchHits.push(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>Twitch stub</title>",
    });
  });

  await page.goto("/");
  expect(await page.content()).not.toContain("example.test/videos");
  await expect(page.locator("iframe")).toHaveCount(0);

  await page.goto("/videos/clip_test_a");
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(0);
  expect(await page.content()).not.toContain("example.test/videos");
  expect(twitchHits).toEqual([]);

  await page.getByRole("button", {
    name: "Play The test claim, with the three minutes before it",
  }).click();

  const iframe = page.locator("iframe");
  await expect(iframe).toHaveCount(1);
  await expect(iframe).toHaveAttribute(
    "src",
    "https://clips.twitch.tv/embed?clip=test-vod-a&parent=127.0.0.1&autoplay=true",
  );
  await expect(iframe).toHaveAttribute(
    "title",
    "The test claim, with the three minutes before it",
  );
  await expect(iframe).toHaveAttribute("allowfullscreen", "");
  await expect.poll(() => twitchHits.length).toBeGreaterThan(0);
  expect(twitchHits[0]).toContain("clips.twitch.tv");
  expect(await page.content()).not.toContain("example.test/videos");

  await page.goto("/videos/clip_test_b");
  await expect(page.locator("[data-chip=private]")).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
  const privatePlay = page.getByRole("button", { name: /^Play / });
  await privatePlay.focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toHaveText("Original video is private or removed.");
  await expect(page.locator("[data-chip=private]")).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(0);
  expect(await page.content()).not.toContain("example.test/videos");
  expect(await page.content()).not.toContain("player.twitch.tv");
  expect(await page.content()).not.toContain("clips.twitch.tv");
});

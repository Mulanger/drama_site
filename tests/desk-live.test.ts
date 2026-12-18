import { describe, expect, it, vi } from "vitest";
import type { Article, Clip, DramaPill, Entity, TimelineEvent } from "@/lib/data/types";

const records = vi.hoisted(() => {
  const entity: Entity = {
    id: "ent_live_a",
    displayName: "Test Creator A",
    aliases: [],
    twitchHandles: [],
    kickHandles: [],
    ytChannelIds: [],
    xHandles: [],
    cutoutPngUrl: null,
    monogram: "A",
    tint: "clay",
    channelLabel: "Twitch",
    isTestData: false,
  };
  const pill: DramaPill = {
    id: "pill_live",
    slug: "test-live-feud",
    title: "Test feud: live seed",
    statusPill: "NEW_DRAMA",
    summaryMd: "Test summary.",
    heatScore: 80,
    embedding: null,
    lastActivityAt: "2026-12-17T17:00:00.000Z",
    dek: "Live test dek.",
    heatLabel: "New",
    startedAt: "2026-12-17T16:00:00.000Z",
    isTestData: false,
  };
  const article: Article = {
    id: "article_live",
    pillId: "pill_live",
    slug: "test-live-article",
    title: "Test article: live seed",
    mdxContent: "Test body.",
    heroImageUrl: null,
    factCheckStatus: "approved",
    publishedAt: "2026-12-17T17:00:00.000Z",
    dek: "Live test dek.",
    byline: "Receipts Desk",
    readMinutes: 2,
    highlight: null,
    correctionsUrl: "/corrections",
    correctionsNote: null,
    isTestData: false,
  };
  const clip: Clip = {
    id: "clip_live",
    sourcePlatform: "twitch",
    sourceVodId: "test-vod",
    vodOffsetSec: 12,
    cdnMp4Url16x9: "https://example.test/a.mp4",
    cdnMp4Url9x16: "https://example.test/b.mp4",
    transcriptJson: { text: "test", words: [] },
    thumbnailUrl: null,
    pillId: "pill_live",
    entityId: "ent_live_a",
    title: "Test live video",
    durationSec: 20,
    caption: "test caption",
    captionKeyword: null,
    sourceRemoved: false,
    live: false,
    isTestData: false,
  };
  const event: TimelineEvent = {
    id: "event_live",
    pillId: "pill_live",
    eventType: "SPARK",
    occurredAt: "2026-12-17T17:00:00.000Z",
    headline: "Test live spark",
    summary: "Test summary.",
    clipId: "clip_live",
    articleId: "article_live",
    isTestData: false,
  };
  return { entity, pill, article, clip, event };
});

vi.mock("@/lib/data", () => ({
  getRepository: () => ({
    async getDramaPills() {
      return [records.pill];
    },
    async getPillBySlug() {
      return records.pill;
    },
    async getTimeline() {
      return [records.event];
    },
    async getClips() {
      return [records.clip];
    },
    async getArticles() {
      return [records.article];
    },
    async getArticleBySlug() {
      return records.article;
    },
    async getEntities() {
      return [records.entity];
    },
    async getPillEntities() {
      return [records.entity];
    },
  }),
}));

import { getHomeDesk } from "@/lib/view/desk";

describe("live desk fallback", () => {
  it("fills the homepage from whatever the repository returns", async () => {
    const desk = await getHomeDesk();
    expect(desk.lead?.slug).toBe("test-live-article");
    expect(desk.rightNow.map((item) => item.id)).toEqual(["pill_live"]);
    expect(desk.videos.map((item) => item.id)).toEqual(["clip_live"]);
    expect(desk.stories).toEqual([]);
    expect(desk.chrome.line).toBe("1 feud on the desk · 1 creator");
  });
});

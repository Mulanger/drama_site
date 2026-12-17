import type {
  Article,
  Clip,
  DramaPill,
  DramaPillEntity,
  Entity,
  TimelineEvent,
} from "@/lib/data/types";

/**
 * Seeded test graph. Every record is fake and named as such.
 * Do not copy names from the design files into this module.
 */

export const entities: Entity[] = [
  {
    id: "ent_test_creator_a",
    displayName: "Test Creator A",
    aliases: ["test creator a", "creator-a"],
    twitchHandles: ["test_creator_a"],
    kickHandles: [],
    ytChannelIds: ["UCtestcreatorA"],
    xHandles: ["@testcreatorA"],
    cutoutPngUrl: null,
    isTestData: true,
  },
  {
    id: "ent_test_creator_b",
    displayName: "Test Creator B",
    aliases: ["test creator b", "creator-b"],
    twitchHandles: [],
    kickHandles: ["test_creator_b"],
    ytChannelIds: ["UCtestcreatorB"],
    xHandles: ["@testcreatorB"],
    cutoutPngUrl: null,
    isTestData: true,
  },
  {
    id: "ent_test_creator_c",
    displayName: "Test Creator C",
    aliases: ["test creator c"],
    twitchHandles: ["test_creator_c"],
    kickHandles: ["test_creator_c"],
    ytChannelIds: [],
    xHandles: [],
    cutoutPngUrl: null,
    isTestData: true,
  },
];

export const dramaPills: DramaPill[] = [
  {
    id: "pill_test_ab",
    slug: "test-creator-a-vs-test-creator-b",
    title: "Test feud: Creator A and Creator B",
    statusPill: "NEW_RESPONSE",
    summaryMd:
      "Test summary. Creator A answered a test claim from Creator B. This is not a real story.",
    heatScore: 91,
    embedding: null,
    lastActivityAt: "2026-12-17T18:00:00.000Z",
    isTestData: true,
  },
  {
    id: "pill_test_c",
    slug: "test-creator-c-note",
    title: "Test feud: Creator C solo note",
    statusPill: "NEW_VIDEO",
    summaryMd: "Test summary for a single-creator fixture. This is not a real story.",
    heatScore: 77,
    embedding: null,
    lastActivityAt: "2026-12-17T16:00:00.000Z",
    isTestData: true,
  },
  {
    id: "pill_test_archived",
    slug: "test-archived-feud",
    title: "Test feud: archived example",
    statusPill: "ARCHIVED",
    summaryMd: "Test summary of a closed fixture. This is not a real story.",
    heatScore: 12,
    embedding: null,
    lastActivityAt: "2026-12-01T12:00:00.000Z",
    isTestData: true,
  },
];

export const dramaPillEntities: DramaPillEntity[] = [
  { pillId: "pill_test_ab", entityId: "ent_test_creator_a", isTestData: true },
  { pillId: "pill_test_ab", entityId: "ent_test_creator_b", isTestData: true },
  { pillId: "pill_test_c", entityId: "ent_test_creator_c", isTestData: true },
  {
    pillId: "pill_test_archived",
    entityId: "ent_test_creator_a",
    isTestData: true,
  },
  {
    pillId: "pill_test_archived",
    entityId: "ent_test_creator_c",
    isTestData: true,
  },
];

export const clips: Clip[] = [
  {
    id: "clip_test_a",
    sourcePlatform: "kick",
    sourceVodId: "test-vod-a",
    vodOffsetSec: 640,
    cdnMp4Url16x9: "https://example.test/videos/test-a-16x9.mp4",
    cdnMp4Url9x16: "https://example.test/videos/test-a-9x16.mp4",
    transcriptJson: {
      text: "This is test transcript text from Creator A.",
      words: [
        { text: "This", startSec: 0, endSec: 0.3 },
        { text: "is", startSec: 0.3, endSec: 0.5 },
        { text: "test", startSec: 0.5, endSec: 0.9 },
      ],
    },
    thumbnailUrl: null,
    isTestData: true,
  },
  {
    id: "clip_test_c",
    sourcePlatform: "twitch",
    sourceVodId: "test-vod-c",
    vodOffsetSec: 120,
    cdnMp4Url16x9: "https://example.test/videos/test-c-16x9.mp4",
    cdnMp4Url9x16: "https://example.test/videos/test-c-9x16.mp4",
    transcriptJson: {
      text: "This is test transcript text from Creator C.",
      words: [{ text: "test", startSec: 0, endSec: 0.4 }],
    },
    thumbnailUrl: null,
    isTestData: true,
  },
];

export const articles: Article[] = [
  {
    id: "article_test_approved",
    pillId: "pill_test_ab",
    slug: "test-article-approved",
    title: "Test article: approved fixture",
    mdxContent:
      "Test article body. Creator A claimed this on a test stream. Not a real quote.",
    heroImageUrl: null,
    factCheckStatus: "approved",
    publishedAt: "2026-12-17T17:30:00.000Z",
    isTestData: true,
  },
  {
    id: "article_test_pending",
    pillId: "pill_test_ab",
    slug: "test-article-pending",
    title: "Test article: pending fixture",
    mdxContent: "Test article body that has not been fact-checked.",
    heroImageUrl: null,
    factCheckStatus: "pending",
    publishedAt: null,
    isTestData: true,
  },
  {
    id: "article_test_rejected",
    pillId: "pill_test_c",
    slug: "test-article-rejected",
    title: "Test article: rejected fixture",
    mdxContent: "Test article body that failed fact-checking.",
    heroImageUrl: null,
    factCheckStatus: "rejected",
    publishedAt: null,
    isTestData: true,
  },
];

export const timelineEvents: TimelineEvent[] = [
  {
    id: "event_test_spark",
    pillId: "pill_test_ab",
    eventType: "SPARK",
    occurredAt: "2026-12-16T22:00:00.000Z",
    headline: "Test event: the spark",
    summary: "Test Creator B made a test claim. This is fixture copy.",
    clipId: null,
    articleId: null,
    isTestData: true,
  },
  {
    id: "event_test_response",
    pillId: "pill_test_ab",
    eventType: "RESPONSE",
    occurredAt: "2026-12-17T18:00:00.000Z",
    headline: "Test event: the response",
    summary: "Test Creator A answered. This is fixture copy.",
    clipId: "clip_test_a",
    articleId: "article_test_approved",
    isTestData: true,
  },
  {
    id: "event_test_clip",
    pillId: "pill_test_c",
    eventType: "CLIP",
    occurredAt: "2026-12-17T16:00:00.000Z",
    headline: "Test event: a video was saved",
    summary: "A test video was cut from a test VOD.",
    clipId: "clip_test_c",
    articleId: null,
    isTestData: true,
  },
];

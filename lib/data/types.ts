/**
 * Read models for the drama graph.
 * Field names match the Supabase tables in the blueprint:
 * entities, drama_pills, drama_pill_entities, timeline_events, clips, articles.
 */

export const platforms = ["twitch", "kick", "youtube"] as const;
export type Platform = (typeof platforms)[number];

/**
 * Pill badges. NEW_VIDEO is stored beside the original blueprint statuses.
 */
export const dramaStatuses = [
  "NEW_DRAMA",
  "NEW_RESPONSE",
  "NEW_VIDEO",
  "COOLING",
  "ARCHIVED",
] as const;
export type DramaStatus = (typeof dramaStatuses)[number];

export const timelineEventTypes = [
  "SPARK",
  "RESPONSE",
  "CLIP",
  "ARTICLE",
] as const;
export type TimelineEventType = (typeof timelineEventTypes)[number];

export const factCheckStatuses = [
  "approved",
  "pending",
  "rejected",
  "needs_review",
] as const;
export type FactCheckStatus = (typeof factCheckStatuses)[number];

export const creatorTints = [
  "clay",
  "periwinkle",
  "sage",
  "lilac",
  "sand",
  "mint",
  "stone",
  "fog",
  "ash",
] as const;
export type CreatorTint = (typeof creatorTints)[number];

export interface Entity {
  id: string;
  displayName: string;
  aliases: string[];
  twitchHandles: string[];
  kickHandles: string[];
  ytChannelIds: string[];
  xHandles: string[];
  cutoutPngUrl: string | null;
  monogram: string;
  tint: CreatorTint;
  channelLabel: string;
  isTestData: boolean;
}

export interface DramaPill {
  id: string;
  slug: string;
  title: string;
  statusPill: DramaStatus;
  summaryMd: string;
  heatScore: number;
  /** pgvector(1536) in Supabase. Fixtures leave this null. */
  embedding: number[] | null;
  lastActivityAt: string;
  dek: string;
  /** Heat-board label. Separate from statusPill when the score is under 75. */
  heatLabel: string;
  startedAt: string;
  isTestData: boolean;
}

export interface DramaPillEntity {
  pillId: string;
  entityId: string;
  isTestData: boolean;
}

export interface TranscriptWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface Transcript {
  text: string;
  words: TranscriptWord[];
}

export interface TimelineEvent {
  id: string;
  pillId: string;
  eventType: TimelineEventType;
  occurredAt: string;
  headline: string;
  summary: string;
  clipId: string | null;
  articleId: string | null;
  isTestData: boolean;
}

export interface Clip {
  id: string;
  sourcePlatform: Platform;
  sourceVodId: string;
  vodOffsetSec: number;
  cdnMp4Url16x9: string;
  cdnMp4Url9x16: string;
  transcriptJson: Transcript;
  thumbnailUrl: string | null;
  /** Optional hub link. Null when the clip is not attached to a story. */
  pillId: string | null;
  /** Who is on camera. Empty when the clip has no entity yet. */
  entityId: string;
  title: string;
  durationSec: number;
  caption: string;
  captionKeyword: string | null;
  /** True when the source VOD was removed. Draws the yellow flag. */
  sourceRemoved: boolean;
  live: boolean;
  isTestData: boolean;
}

export interface Article {
  id: string;
  pillId: string;
  slug: string;
  title: string;
  mdxContent: string;
  heroImageUrl: string | null;
  factCheckStatus: FactCheckStatus;
  publishedAt: string | null;
  dek: string;
  byline: string;
  readMinutes: number;
  /** Word inside the title drawn as a signal mark. */
  highlight: string | null;
  /** Corrections link. Null falls back to /corrections. */
  correctionsUrl: string | null;
  correctionsNote: string | null;
  isTestData: boolean;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  tint: CreatorTint;
}

export interface Poll {
  id: string;
  pillId: string;
  question: string;
  options: PollOption[];
  selectedOptionId: string | null;
  isTestData: boolean;
}

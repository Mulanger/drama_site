/**
 * Read models for the drama graph.
 * Field names match the Supabase tables in the blueprint:
 * entities, drama_pills, drama_pill_entities, timeline_events, clips, articles.
 */

export const platforms = ["twitch", "kick", "youtube"] as const;
export type Platform = (typeof platforms)[number];

/**
 * Blueprint statuses, plus NEW_VIDEO from the UI kit.
 * The database enum does not include NEW_VIDEO yet. See docs/design-system.md.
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

export interface Entity {
  id: string;
  displayName: string;
  aliases: string[];
  twitchHandles: string[];
  kickHandles: string[];
  ytChannelIds: string[];
  xHandles: string[];
  cutoutPngUrl: string | null;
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
  isTestData: boolean;
}

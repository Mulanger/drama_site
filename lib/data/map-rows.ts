import { readVideoSource } from "@/lib/video-source";
import {
  creatorTints,
  dramaStatuses,
  factCheckStatuses,
  platforms,
  timelineEventTypes,
  type Article,
  type Clip,
  type CreatorTint,
  type DramaPill,
  type DramaStatus,
  type Entity,
  type FactCheckStatus,
  type Platform,
  type TimelineEvent,
  type TimelineEventType,
  type Transcript,
} from "@/lib/data/types";

export class RowError extends Error {
  constructor(table: string, id: string, message: string) {
    super(`${table} ${id || "(missing id)"}: ${message}`);
    this.name = "RowError";
  }
}

function asRecord(value: unknown, table: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new RowError(table, "", "row was not an object");
  }
  return value as Record<string, unknown>;
}

function text(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): string {
  const value = row[field];
  if (typeof value !== "string") {
    throw new RowError(table, id, `missing ${field}`);
  }
  return value;
}

function requiredString(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): string {
  const value = text(row, table, id, field);
  if (value.length === 0) {
    throw new RowError(table, id, `missing ${field}`);
  }
  return value;
}

function nullableString(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): string | null {
  const value = row[field];
  if (value == null) return null;
  if (typeof value !== "string") {
    throw new RowError(table, id, `invalid ${field}`);
  }
  return value;
}

function stringArray(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): string[] {
  const value = row[field];
  if (value == null) return [];
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new RowError(table, id, `invalid ${field}`);
  }
  return value;
}

function requiredBoolean(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): boolean {
  const value = row[field];
  if (typeof value !== "boolean") {
    throw new RowError(table, id, `invalid ${field}`);
  }
  return value;
}

function requiredInt(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): number {
  const value = row[field];
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new RowError(table, id, `invalid ${field}`);
  }
  return value;
}

function requiredIso(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): string {
  const value = requiredString(row, table, id, field);
  const time = Date.parse(value);
  if (Number.isNaN(time)) {
    throw new RowError(table, id, `invalid ${field}`);
  }
  return new Date(time).toISOString();
}

function nullableIso(
  row: Record<string, unknown>,
  table: string,
  id: string,
  field: string,
): string | null {
  const value = row[field];
  if (value == null) return null;
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    throw new RowError(table, id, `invalid ${field}`);
  }
  return new Date(value).toISOString();
}

function oneOf<T extends string>(
  value: string,
  allowed: readonly T[],
  table: string,
  id: string,
  field: string,
): T {
  if ((allowed as readonly string[]).includes(value)) return value as T;
  throw new RowError(table, id, `unknown ${field}`);
}

function rowId(row: Record<string, unknown>): string {
  return typeof row.id === "string" ? row.id : "";
}

export function mapEntity(value: unknown): Entity {
  const row = asRecord(value, "entities");
  const id = rowId(row);
  const tint = oneOf(
    requiredString(row, "entities", id, "tint"),
    creatorTints,
    "entities",
    id,
    "tint",
  ) as CreatorTint;
  return {
    id: requiredString(row, "entities", id, "id"),
    displayName: requiredString(row, "entities", id, "display_name"),
    aliases: stringArray(row, "entities", id, "aliases"),
    twitchHandles: stringArray(row, "entities", id, "twitch_handles"),
    kickHandles: stringArray(row, "entities", id, "kick_handles"),
    ytChannelIds: stringArray(row, "entities", id, "yt_channel_ids"),
    xHandles: stringArray(row, "entities", id, "x_handles"),
    cutoutPngUrl: nullableString(row, "entities", id, "cutout_png_url"),
    monogram: requiredString(row, "entities", id, "monogram"),
    tint,
    channelLabel: text(row, "entities", id, "channel_label"),
    isTestData: requiredBoolean(row, "entities", id, "is_test_data"),
  };
}

export function parseEmbedding(value: unknown, id: string): number[] | null {
  if (value == null || value === "") return null;
  const parsed = typeof value === "string" ? parseEmbeddingString(value, id) : value;
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== "number")) {
    throw new RowError("drama_pills", id, "invalid embedding");
  }
  return parsed;
}

function parseEmbeddingString(value: string, id: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    throw new RowError("drama_pills", id, "invalid embedding");
  }
}

export function mapPill(value: unknown): DramaPill {
  const row = asRecord(value, "drama_pills");
  const id = rowId(row);
  const statusPill = oneOf(
    requiredString(row, "drama_pills", id, "status_pill"),
    dramaStatuses,
    "drama_pills",
    id,
    "status_pill",
  ) as DramaStatus;
  return {
    id: requiredString(row, "drama_pills", id, "id"),
    slug: requiredString(row, "drama_pills", id, "slug"),
    title: requiredString(row, "drama_pills", id, "title"),
    statusPill,
    summaryMd: text(row, "drama_pills", id, "summary_md"),
    heatScore: requiredInt(row, "drama_pills", id, "heat_score"),
    embedding: parseEmbedding(row.embedding, id),
    lastActivityAt: requiredIso(row, "drama_pills", id, "last_activity_at"),
    dek: text(row, "drama_pills", id, "dek"),
    heatLabel: text(row, "drama_pills", id, "heat_label"),
    startedAt: requiredIso(row, "drama_pills", id, "started_at"),
    isTestData: requiredBoolean(row, "drama_pills", id, "is_test_data"),
  };
}

export function mapTimeline(value: unknown): TimelineEvent {
  const row = asRecord(value, "timeline_events");
  const id = rowId(row);
  const eventType = oneOf(
    requiredString(row, "timeline_events", id, "event_type"),
    timelineEventTypes,
    "timeline_events",
    id,
    "event_type",
  ) as TimelineEventType;
  return {
    id: requiredString(row, "timeline_events", id, "id"),
    pillId: requiredString(row, "timeline_events", id, "pill_id"),
    eventType,
    occurredAt: requiredIso(row, "timeline_events", id, "occurred_at"),
    headline: requiredString(row, "timeline_events", id, "headline"),
    summary: text(row, "timeline_events", id, "summary"),
    clipId: nullableString(row, "timeline_events", id, "clip_id"),
    articleId: nullableString(row, "timeline_events", id, "article_id"),
    isTestData: requiredBoolean(row, "timeline_events", id, "is_test_data"),
  };
}

/**
 * `twitch_embed` has no rendered file, so null and "" are stored as "".
 * `self_hosted` still requires a non-empty URL.
 */
function hostedMp4(
  row: Record<string, unknown>,
  id: string,
  field: string,
): string {
  const value = row[field];
  const requireUrl = readVideoSource(process.env) === "self_hosted";
  if (value == null) {
    if (requireUrl) throw new RowError("clips", id, `missing ${field}`);
    return "";
  }
  if (typeof value !== "string") {
    throw new RowError("clips", id, `invalid ${field}`);
  }
  if (value.trim().length === 0) {
    if (requireUrl) throw new RowError("clips", id, `missing ${field}`);
    return "";
  }
  return value;
}

function mapTranscript(value: unknown, id: string): Transcript {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new RowError("clips", id, "invalid transcript_json");
  }
  const record = value as Record<string, unknown>;
  if (typeof record.text !== "string" || !Array.isArray(record.words)) {
    throw new RowError("clips", id, "invalid transcript_json");
  }
  const words = record.words.map((word) => {
    if (!word || typeof word !== "object" || Array.isArray(word)) {
      throw new RowError("clips", id, "invalid transcript_json");
    }
    const item = word as Record<string, unknown>;
    if (
      typeof item.text !== "string" ||
      typeof item.startSec !== "number" ||
      typeof item.endSec !== "number"
    ) {
      throw new RowError("clips", id, "invalid transcript_json");
    }
    return { text: item.text, startSec: item.startSec, endSec: item.endSec };
  });
  return { text: record.text, words };
}

export function mapClip(value: unknown): Clip {
  const row = asRecord(value, "clips");
  const id = rowId(row);
  const sourcePlatform = oneOf(
    requiredString(row, "clips", id, "source_platform"),
    platforms,
    "clips",
    id,
    "source_platform",
  ) as Platform;
  return {
    id: requiredString(row, "clips", id, "id"),
    sourcePlatform,
    sourceVodId: requiredString(row, "clips", id, "source_vod_id"),
    vodOffsetSec: requiredInt(row, "clips", id, "vod_offset_sec"),
    cdnMp4Url16x9: hostedMp4(row, id, "cdn_mp4_url_16x9"),
    cdnMp4Url9x16: hostedMp4(row, id, "cdn_mp4_url_9x16"),
    transcriptJson: mapTranscript(row.transcript_json, id),
    thumbnailUrl: nullableString(row, "clips", id, "thumbnail_url"),
    pillId: nullableString(row, "clips", id, "pill_id"),
    entityId: nullableString(row, "clips", id, "entity_id") ?? "",
    title: requiredString(row, "clips", id, "title"),
    durationSec: requiredInt(row, "clips", id, "duration_sec"),
    caption: text(row, "clips", id, "caption_text"),
    captionKeyword: nullableString(row, "clips", id, "caption_keyword"),
    sourceRemoved: requiredBoolean(row, "clips", id, "original_private"),
    live: requiredBoolean(row, "clips", id, "is_live"),
    isTestData: requiredBoolean(row, "clips", id, "is_test_data"),
  };
}

/**
 * Returns null when the row is not approved, even if a query returned it.
 * The query also filters, and RLS hides the other statuses from anon.
 */
export function mapArticle(value: unknown): Article | null {
  const row = asRecord(value, "articles");
  const id = rowId(row);
  const factCheckStatus = oneOf(
    requiredString(row, "articles", id, "fact_check_status"),
    factCheckStatuses,
    "articles",
    id,
    "fact_check_status",
  ) as FactCheckStatus;
  if (factCheckStatus !== "approved") return null;
  return {
    id: requiredString(row, "articles", id, "id"),
    pillId: requiredString(row, "articles", id, "pill_id"),
    slug: requiredString(row, "articles", id, "slug"),
    title: requiredString(row, "articles", id, "title"),
    mdxContent: text(row, "articles", id, "mdx_content"),
    heroImageUrl: nullableString(row, "articles", id, "hero_image_url"),
    factCheckStatus,
    publishedAt: nullableIso(row, "articles", id, "published_at"),
    dek: text(row, "articles", id, "dek"),
    byline: text(row, "articles", id, "byline"),
    readMinutes: requiredInt(row, "articles", id, "read_minutes"),
    highlight: nullableString(row, "articles", id, "highlight"),
    correctionsUrl: nullableString(row, "articles", id, "corrections_url"),
    correctionsNote: nullableString(row, "articles", id, "corrections_note"),
    isTestData: requiredBoolean(row, "articles", id, "is_test_data"),
  };
}

export function mapPillLink(value: unknown): { entityId: string; position: number } {
  const row = asRecord(value, "drama_pill_entities");
  const entityId = requiredString(row, "drama_pill_entities", "", "entity_id");
  const position = row.position == null ? 0 : requiredInt(row, "drama_pill_entities", entityId, "position");
  return { entityId, position };
}

export function comparePills(left: DramaPill, right: DramaPill): number {
  if (right.heatScore !== left.heatScore) return right.heatScore - left.heatScore;
  return right.lastActivityAt.localeCompare(left.lastActivityAt);
}

export function compareArticles(left: Article, right: Article): number {
  const leftTime = left.publishedAt ?? "";
  const rightTime = right.publishedAt ?? "";
  return rightTime.localeCompare(leftTime);
}

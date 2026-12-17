import type { DramaStatus, Platform } from "@/lib/data/types";
import { FIXTURE_NOW } from "@/lib/data/fixtures";
import { classifyTwitchSource } from "@/lib/video-source";

const utc: Intl.DateTimeFormatOptions = { timeZone: "UTC" };

export function formatDeskDate(iso: string = FIXTURE_NOW): string {
  return new Intl.DateTimeFormat("en-GB", {
    ...utc,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(iso));
}

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    ...utc,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export function formatClock(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    ...utc,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

export function formatRelative(iso: string, nowIso: string = FIXTURE_NOW): string {
  const minutes = Math.round((Date.parse(nowIso) - Date.parse(iso)) / 60000);
  if (minutes < 60) {
    return `${Math.max(minutes, 0)} min ago`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours} h ago`;
  }
  if (hours < 48) {
    return "Yesterday";
  }
  return formatDay(iso);
}

export function formatVodTimestamp(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remain = seconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(remain).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }
  return `${minutes}:${ss}`;
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const remain = seconds % 60;
  return `${minutes}:${String(remain).padStart(2, "0")}`;
}

/**
 * Fixture mode keeps the frozen desk clock so screenshots stay put.
 * A live Supabase read uses the real UTC time.
 */
export function deskNow(): string {
  const source = process.env.DATA_SOURCE?.trim() || "fixtures";
  if (source === "supabase") return new Date().toISOString();
  return FIXTURE_NOW;
}

/** `Sat 12 Dec`. Parts are joined so the string does not depend on locale punctuation. */
export function formatStarted(iso: string): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(time));
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return [pick("weekday"), pick("day"), pick("month")].filter(Boolean).join(" ");
}

/**
 * Pill `started_at` when it parses. Otherwise the earliest timeline
 * `occurred_at` or `created_at`.
 */
export function resolveStartedAt(
  startedAt: string | null | undefined,
  events: { occurredAt?: string | null; createdAt?: string | null }[] = [],
): string {
  if (startedAt && !Number.isNaN(Date.parse(startedAt))) return startedAt;
  const times = events
    .flatMap((event) => [event.occurredAt, event.createdAt])
    .filter((value): value is string => {
      if (!value) return false;
      return !Number.isNaN(Date.parse(value));
    })
    .sort((left, right) => Date.parse(left) - Date.parse(right));
  return times[0] ?? "";
}

/** Inclusive UTC day count from `started_at`. Day 1 is the start date. */
export function formatFeudDay(startedAt: string, nowIso: string = deskNow()): string {
  const start = Date.parse(startedAt);
  const now = Date.parse(nowIso);
  if (Number.isNaN(start) || Number.isNaN(now)) return "";
  const startDay = Date.UTC(
    new Date(start).getUTCFullYear(),
    new Date(start).getUTCMonth(),
    new Date(start).getUTCDate(),
  );
  const nowDay = Date.UTC(
    new Date(now).getUTCFullYear(),
    new Date(now).getUTCMonth(),
    new Date(now).getUTCDate(),
  );
  const span = Math.round((nowDay - startDay) / 86_400_000);
  return `Day ${Math.max(span, 0) + 1}`;
}

/** Shown under a featured video only when the source was marked private. */
export function savedSourceNote(sourceRemoved: boolean): string | null {
  if (!sourceRemoved) return null;
  return "Saved before the original was marked private";
}

/**
 * Twitch clips omit the VOD offset. The duration chip already shows length.
 * Twitch VODs are numeric ids, `v` plus digits, or `/videos/<digits>`.
 * Kick and YouTube keep the offset.
 */
export function platformChip(
  platform: Platform,
  offsetSec: number,
  live: boolean,
  sourceVodId?: string | null,
): string {
  if (platform === "twitch") {
    const kind = classifyTwitchSource(sourceVodId ?? "")?.kind;
    if (kind === "clip") return "TWITCH CLIP";
    if (kind === "vod") return `TWITCH VOD · ${formatVodTimestamp(offsetSec)}`;
    return "TWITCH";
  }
  const name =
    platform === "youtube" ? (live ? "YOUTUBE LIVE" : "YOUTUBE VOD") : "KICK VOD";
  return `${name} · ${formatVodTimestamp(offsetSec)}`;
}

export function platformName(platform: Platform): string {
  if (platform === "kick") return "Kick";
  if (platform === "youtube") return "YouTube";
  return "Twitch";
}

export type HeatTone = "signal" | "ink" | "cooling";

export function heatTone(score: number, status: DramaStatus): HeatTone {
  if (status === "COOLING" || status === "ARCHIVED") {
    return "cooling";
  }
  if (score >= 75) {
    return "signal";
  }
  return "ink";
}

export function heatLabelClass(status: DramaStatus, label: string): string {
  if (status === "COOLING" || status === "ARCHIVED") {
    return "text-cooling-ink";
  }
  if (label === "Response") return "text-reply";
  if (label === "New") return "text-signal";
  if (label === "Video") return "text-ink";
  return "text-quiet";
}

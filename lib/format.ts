import type { DramaStatus, Platform } from "@/lib/data/types";
import { FIXTURE_NOW } from "@/lib/data/fixtures";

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

export function platformChip(
  platform: Platform,
  offsetSec: number,
  live: boolean,
): string {
  const name =
    platform === "youtube"
      ? live
        ? "YOUTUBE LIVE"
        : "YOUTUBE VOD"
      : platform === "kick"
        ? "KICK VOD"
        : "TWITCH VOD";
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

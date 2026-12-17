import type { Platform } from "@/lib/data/types";

/**
 * Playback mode for receipts. videos.
 *
 * `twitch_embed` is the default. The browser gets a Twitch player URL and
 * never receives `cdn_mp4_url_16x9` or `cdn_mp4_url_9x16`.
 * `self_hosted` plays one of those rendered files in a native `<video>`.
 *
 * An empty value is `twitch_embed`. Any other value throws from
 * `resolveVideoSource` — the page fails instead of guessing.
 */
export const videoSources = ["twitch_embed", "self_hosted"] as const;
export type VideoSource = (typeof videoSources)[number];

export type HostedFile = "16x9" | "9x16";

export type EnvLike = Record<string, string | undefined>;

export const playbackNotices = {
  privateTwitch: "Original Twitch video is private or removed.",
  privateOther: "Original video is private or removed.",
  notTwitch: "This video is not on Twitch, so it cannot play here.",
  unplayableTwitch: "This Twitch video cannot be opened from here.",
  missingFile: "This video file is not available.",
} as const;

export type TwitchTarget =
  | { kind: "vod"; id: string }
  | { kind: "clip"; id: string };

export type ClientPlayback =
  | {
      mode: "twitch_embed";
      action: "embed";
      embedKind: "vod";
      id: string;
      time: string;
      parents: string[];
    }
  | {
      mode: "twitch_embed";
      action: "embed";
      embedKind: "clip";
      id: string;
      parents: string[];
    }
  | {
      mode: "twitch_embed";
      action: "notice";
      notice: string;
    }
  | {
      mode: "self_hosted";
      action: "file";
      src: string;
      poster: string | null;
    }
  | {
      mode: "self_hosted";
      action: "notice";
      notice: string;
    };

export type PlaybackSource = {
  sourcePlatform: Platform;
  sourceVodId: string;
  vodOffsetSec: number;
  /** Maps from `original_private`. */
  sourceRemoved: boolean;
  cdnMp4Url16x9: string;
  cdnMp4Url9x16: string;
  thumbnailUrl: string | null;
};

const CLIP_SLUG = /^[A-Za-z0-9][A-Za-z0-9_-]{0,120}$/;
const TWITCH_URL =
  /^(?:https?:\/\/)?(?:(?:www|m|player|clips)\.)?twitch\.tv(?:\/|\?|$)/i;

export function resolveVideoSource(value: string | null | undefined): VideoSource {
  const trimmed = (value ?? "").trim();
  if (trimmed === "" || trimmed === "twitch_embed") return "twitch_embed";
  if (trimmed === "self_hosted") return "self_hosted";
  const shown = trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed;
  throw new Error(
    `VIDEO_SOURCE must be "twitch_embed" or "self_hosted". Received "${shown}".`,
  );
}

/** Unprefixed `VIDEO_SOURCE` wins. `NEXT_PUBLIC_VIDEO_SOURCE` is the fallback. */
export function readVideoSource(env: EnvLike): VideoSource {
  const explicit = envValue(env, "VIDEO_SOURCE");
  const fallback = envValue(env, "NEXT_PUBLIC_VIDEO_SOURCE");
  return resolveVideoSource(explicit || fallback);
}

/** Twitch `time` query value. Hours are unpadded. Minutes and seconds are two digits. */
export function formatTwitchOffset(totalSeconds: number): string {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remain = seconds % 60;
  return `${hours}h${String(minutes).padStart(2, "0")}m${String(remain).padStart(2, "0")}s`;
}

export function classifyTwitchSource(sourceVodId: string): TwitchTarget | null {
  const raw = sourceVodId.trim();
  if (!raw) return null;
  if (TWITCH_URL.test(raw)) return classifyTwitchUrl(raw);
  if (/^\d+$/.test(raw)) return { kind: "vod", id: raw };
  const prefixed = /^v(\d+)$/i.exec(raw);
  if (prefixed?.[1]) return { kind: "vod", id: prefixed[1] };
  if (CLIP_SLUG.test(raw)) return { kind: "clip", id: raw };
  return null;
}

export function normalizeHostname(value: string | null | undefined): string | null {
  if (!value) return null;
  let host = value.trim().toLowerCase();
  if (!host) return null;
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  host = host.split("/")[0] ?? "";
  host = (host.split("?")[0] ?? "").split("#")[0] ?? "";
  if (!host || host.startsWith("[")) return null;
  host = host.replace(/:\d+$/, "").replace(/\.$/, "");
  if (!isHostname(host)) return null;
  return host;
}

export function hostnameFromSiteUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  try {
    const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    return normalizeHostname(new URL(withProtocol).hostname);
  } catch {
    return normalizeHostname(trimmed);
  }
}

/**
 * Hostnames from configuration only. Does not add `localhost`.
 * The browser adds `window.location.hostname` when the player opens.
 */
export function configuredEmbedParents(
  input: {
    twitchEmbedParents?: string | null;
    siteUrl?: string | null;
    publicSiteUrl?: string | null;
  } = {},
): string[] {
  const fromList = (input.twitchEmbedParents ?? "")
    .split(",")
    .map((part) => normalizeHostname(part))
    .filter((host): host is string => host !== null);
  const site = hostnameFromSiteUrl(input.siteUrl);
  const pub = hostnameFromSiteUrl(input.publicSiteUrl);
  return unique([...fromList, ...(site ? [site] : []), ...(pub ? [pub] : [])]);
}

/**
 * Parent hostnames for Twitch's `parent` parameter.
 * Order: `TWITCH_EMBED_PARENTS`, then `SITE_URL`, then `NEXT_PUBLIC_SITE_URL`,
 * then the runtime hostname. Duplicates are dropped.
 * When that list is empty, the parent is `localhost` (dev and unit tests).
 */
export function resolveEmbedParents(
  input: {
    twitchEmbedParents?: string | null;
    siteUrl?: string | null;
    publicSiteUrl?: string | null;
    runtimeHostname?: string | null;
  } = {},
): string[] {
  const runtime = normalizeHostname(input.runtimeHostname);
  const hosts = configuredEmbedParents(input);
  if (runtime) hosts.push(runtime);
  const list = unique(hosts);
  if (list.length === 0) return ["localhost"];
  return list;
}

export function buildTwitchEmbedUrl(input: {
  kind: "vod" | "clip";
  id: string;
  time?: string;
  parents: readonly string[];
}): string {
  const parents = input.parents.length > 0 ? input.parents : ["localhost"];
  const params = new URLSearchParams();
  if (input.kind === "vod") {
    params.set("video", input.id);
    params.set("time", input.time && input.time.length > 0 ? input.time : "0h00m00s");
    for (const parent of parents) params.append("parent", parent);
    params.set("autoplay", "true");
    return `https://player.twitch.tv/?${params.toString()}`;
  }
  params.set("clip", input.id);
  for (const parent of parents) params.append("parent", parent);
  params.set("autoplay", "true");
  return `https://clips.twitch.tv/embed?${params.toString()}`;
}

/**
 * Props safe to pass into the client player.
 * In `twitch_embed` mode the returned object has no rendered MP4 URL.
 */
export function clientPlaybackFor(
  video: PlaybackSource,
  options: {
    source: VideoSource;
    parents?: readonly string[];
    file?: HostedFile;
  },
): ClientPlayback {
  if (options.source === "self_hosted") {
    const file = options.file ?? "16x9";
    const src = (file === "9x16" ? video.cdnMp4Url9x16 : video.cdnMp4Url16x9).trim();
    if (!src) {
      return {
        mode: "self_hosted",
        action: "notice",
        notice: playbackNotices.missingFile,
      };
    }
    return {
      mode: "self_hosted",
      action: "file",
      src,
      poster: video.thumbnailUrl?.trim() || null,
    };
  }

  if (video.sourceRemoved) {
    return {
      mode: "twitch_embed",
      action: "notice",
      notice:
        video.sourcePlatform === "twitch"
          ? playbackNotices.privateTwitch
          : playbackNotices.privateOther,
    };
  }

  if (video.sourcePlatform !== "twitch") {
    return {
      mode: "twitch_embed",
      action: "notice",
      notice: playbackNotices.notTwitch,
    };
  }

  const target = classifyTwitchSource(video.sourceVodId);
  if (!target) {
    return {
      mode: "twitch_embed",
      action: "notice",
      notice: playbackNotices.unplayableTwitch,
    };
  }

  const parents = [...(options.parents ?? [])];
  if (target.kind === "vod") {
    return {
      mode: "twitch_embed",
      action: "embed",
      embedKind: "vod",
      id: target.id,
      time: formatTwitchOffset(video.vodOffsetSec),
      parents,
    };
  }
  return {
    mode: "twitch_embed",
    action: "embed",
    embedKind: "clip",
    id: target.id,
    parents,
  };
}

export function embedSrcFor(
  playback: Extract<ClientPlayback, { action: "embed" }>,
  runtimeHostname: string | null,
): string {
  const parents = resolveEmbedParents({
    twitchEmbedParents: playback.parents.join(","),
    runtimeHostname,
  });
  return buildTwitchEmbedUrl({
    kind: playback.embedKind,
    id: playback.id,
    time: playback.embedKind === "vod" ? playback.time : undefined,
    parents,
  });
}

function classifyTwitchUrl(raw: string): TwitchTarget | null {
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const parts = url.pathname.split("/").filter(Boolean).map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });

  if (host === "clips.twitch.tv") {
    if (parts[0] === "embed") {
      return slugTarget(url.searchParams.get("clip"));
    }
    return slugTarget(parts[0] ?? null);
  }

  if (host !== "twitch.tv" && host !== "m.twitch.tv" && host !== "player.twitch.tv") {
    return null;
  }

  const videoIndex = parts.findIndex((part) => part.toLowerCase() === "videos");
  if (videoIndex >= 0) {
    return vodTarget(parts[videoIndex + 1] ?? null);
  }
  const clipIndex = parts.findIndex((part) => part.toLowerCase() === "clip");
  if (clipIndex >= 0) {
    return slugTarget(parts[clipIndex + 1] ?? null);
  }
  if (host === "player.twitch.tv") {
    const video = url.searchParams.get("video");
    if (video) return vodTarget(video);
    return slugTarget(url.searchParams.get("clip"));
  }
  return null;
}

function vodTarget(value: string | null): TwitchTarget | null {
  if (!value) return null;
  const digits = /^v?(\d+)$/i.exec(value.trim());
  if (!digits?.[1]) return null;
  return { kind: "vod", id: digits[1] };
}

function slugTarget(value: string | null): TwitchTarget | null {
  const slug = value?.trim() ?? "";
  if (!CLIP_SLUG.test(slug) || /^\d+$/.test(slug)) return null;
  return { kind: "clip", id: slug };
}

function envValue(env: EnvLike, name: string): string {
  return env[name]?.trim() ?? "";
}

function isHostname(host: string): boolean {
  if (host.length === 0 || host.length > 253) return false;
  if (host === "localhost") return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    return host.split(".").every((part) => {
      const octet = Number(part);
      return octet >= 0 && octet <= 255 && String(octet) === part;
    });
  }
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])$/.test(
    host,
  );
}

function unique(hosts: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const host of hosts) {
    if (seen.has(host)) continue;
    seen.add(host);
    result.push(host);
  }
  return result;
}

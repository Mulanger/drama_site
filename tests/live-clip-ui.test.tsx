/** @vitest-environment happy-dom */
import { createElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeDeskView } from "@/components/home-desk";
import { HubDeskView } from "@/components/hub-desk";
import { VideoFrame } from "@/components/video-frame";
import { mapClip } from "@/lib/data/map-rows";
import {
  formatStarted,
  platformChip,
  resolveStartedAt,
  savedSourceNote,
} from "@/lib/format";
import { FRAME_POSTER } from "@/lib/poster";
import { getHomeDesk, getHubDesk } from "@/lib/view/desk";
import type { VideoView } from "@/lib/view/desk";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
  }) => createElement("a", { href, ...props }, children),
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt?: string; src?: string }) =>
    createElement("img", { alt: alt ?? "", src: src ?? "" }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

const THUMB = "https://static-cdn.jtvnw.net/twitch-clips-thumbnails-prod/clip.jpg";

function clipRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "clip_live",
    source_platform: "twitch",
    source_vod_id: "AwkwardHelplessSalamander",
    vod_offset_sec: 23509,
    cdn_mp4_url_16x9: "https://example.test/a.mp4",
    cdn_mp4_url_9x16: "https://example.test/b.mp4",
    transcript_json: { text: "hello", words: [{ text: "hello", startSec: 0, endSec: 0.4 }] },
    thumbnail_url: THUMB,
    duration_sec: 41,
    caption_text: "caption",
    caption_keyword: null,
    original_private: false,
    entity_id: "ent_live",
    title: "Live clip",
    is_live: false,
    is_test_data: false,
    ...overrides,
  };
}

async function sampleVideo(overrides: Partial<VideoView> = {}): Promise<VideoView> {
  const desk = await getHomeDesk();
  const base = desk.videos[0];
  if (!base) throw new Error("fixture desk has no video");
  return { ...base, ...overrides };
}

describe("clip poster", () => {
  it("renders a real thumbnail before play and falls back when it is missing", async () => {
    const withThumb = await sampleVideo({
      thumbnailUrl: THUMB,
      sourcePlatform: "twitch",
      sourceVodId: "AwkwardHelplessSalamander",
      vodOffsetSec: 23509,
    });
    const html = renderToStaticMarkup(<VideoFrame video={withThumb} source="twitch_embed" />);
    expect(html).toContain(`src="${THUMB}"`);
    expect(html).not.toContain(`src="${FRAME_POSTER}"`);
    expect(html).not.toContain("<iframe");
    expect(html).toContain("aspect-video");
    expect(html).toContain("object-cover");

    for (const thumbnailUrl of [null, "", "   ", "not a url", "http://static-cdn.jtvnw.net/a.jpg"]) {
      const plain = renderToStaticMarkup(
        <VideoFrame video={{ ...withThumb, thumbnailUrl }} source="twitch_embed" />,
      );
      expect(plain).toContain(`src="${FRAME_POSTER}"`);
      expect(plain).not.toContain(THUMB);
    }
  });

  it("swaps to the local frame when the thumbnail errors", async () => {
    const withThumb = await sampleVideo({ thumbnailUrl: THUMB });
    const container = document.createElement("div");
    document.body.appendChild(container);
    let root: Root | undefined;
    await act(async () => {
      root = createRoot(container);
      root.render(<VideoFrame video={withThumb} source="twitch_embed" />);
    });
    const poster = container.querySelector("[data-video-frame] img");
    expect(poster?.getAttribute("src")).toBe(THUMB);
    await act(async () => {
      poster?.dispatchEvent(new Event("error"));
    });
    expect(container.querySelector("[data-video-frame] img")?.getAttribute("src")).toBe(FRAME_POSTER);
    await act(async () => {
      root?.unmount();
    });
    container.remove();
  });
});

describe("Twitch clip and VOD labels", () => {
  it("labels a clip without the VOD timestamp and a VOD with it", async () => {
    expect(platformChip("twitch", 23509, false, "AwkwardHelplessSalamander")).toBe("TWITCH CLIP");
    expect(platformChip("twitch", 23509, false, "https://clips.twitch.tv/AwkwardHelplessSalamander")).toBe(
      "TWITCH CLIP",
    );
    expect(
      platformChip("twitch", 23509, false, "https://www.twitch.tv/somechannel/clip/Some-Slug_1"),
    ).toBe("TWITCH CLIP");
    expect(platformChip("twitch", 23509, false, "2345678901")).toBe("TWITCH VOD · 6:31:49");
    expect(platformChip("twitch", 23509, false, "v2345678901")).toBe("TWITCH VOD · 6:31:49");
    expect(platformChip("twitch", 23509, false, "https://www.twitch.tv/videos/2345678901")).toBe(
      "TWITCH VOD · 6:31:49",
    );

    const clip = await sampleVideo({
      sourcePlatform: "twitch",
      sourceVodId: "AwkwardHelplessSalamander",
      vodOffsetSec: 23509,
      live: false,
    });
    const clipHtml = renderToStaticMarkup(<VideoFrame video={clip} source="twitch_embed" />);
    expect(clipHtml).toContain("TWITCH CLIP");
    expect(clipHtml).not.toContain("TWITCH VOD");
    expect(clipHtml).not.toContain("6:31:49");

    const vod = await sampleVideo({
      sourcePlatform: "twitch",
      sourceVodId: "2345678901",
      vodOffsetSec: 23509,
      live: false,
    });
    const vodHtml = renderToStaticMarkup(<VideoFrame video={vod} source="twitch_embed" />);
    expect(vodHtml).toContain("TWITCH VOD · 6:31:49");
    expect(vodHtml).not.toContain("TWITCH CLIP");
  });
});

describe("live copy", () => {
  it("renders the pill start date and drops fixture sentences", async () => {
    const home = await getHomeDesk();
    const homeHtml = renderToStaticMarkup(<HomeDeskView desk={home} />);
    const started = formatStarted(home.storySoFar?.pill.startedAt ?? "");
    expect(started).toBe("Sat 12 Dec");
    expect(homeHtml).toContain(`Started ${started}`);
    expect(homeHtml).toContain(savedSourceNote(true));
    expect(savedSourceNote(true)).not.toContain("test VOD");
    expect(homeHtml).not.toContain("Saved before the test VOD was marked removed");
    expect(homeHtml).not.toContain("Test accounts · 4 posts");
    expect(home.sideVideo?.sourceRemoved).toBe(true);

    const hub = await getHubDesk("test-creator-a-vs-test-creator-b");
    expect(hub).toBeTruthy();
    const hubHtml = renderToStaticMarkup(<HubDeskView desk={hub!} />);
    expect(hubHtml).toContain(`<dd class="text-stat">${formatStarted(hub!.pill.startedAt)}</dd>`);
    expect(hubHtml).toContain("Test clip accounts pick up Wednesday");
    expect(hubHtml).toContain("Four test accounts posted it within 20 minutes.");
    expect(hubHtml).not.toContain("Test accounts · 4 posts");
    expect(hubHtml).not.toContain("Saved before the test VOD was marked removed");
    expect(hubHtml).toContain("TWITCH CLIP");

    const shifted = {
      ...hub!,
      pill: { ...hub!.pill, startedAt: "2026-01-03T00:00:00.000Z" },
    };
    const shiftedHtml = renderToStaticMarkup(<HubDeskView desk={shifted} />);
    expect(shiftedHtml).toContain('<dd class="text-stat">Sat 3 Jan</dd>');

    const fallen = {
      ...hub!,
      pill: { ...hub!.pill, startedAt: "" },
      events: [{ ...hub!.events[0]!, occurredAt: "2026-03-01T12:00:00.000Z" }],
    };
    const fallenHtml = renderToStaticMarkup(<HubDeskView desk={fallen} />);
    expect(fallenHtml).toContain('<dd class="text-stat">Sun 1 Mar</dd>');
    expect(resolveStartedAt(null, [{ createdAt: "2026-06-02T00:00:00.000Z" }])).toBe(
      "2026-06-02T00:00:00.000Z",
    );
    expect(formatStarted("2026-06-02T00:00:00.000Z")).toBe("Tue 2 Jun");

    const banned = ["test VOD", "Test accounts", "Started Sat 12 Dec", "Sat 12 Dec"];
    const roots = ["app", "components"];
    for (const root of roots) {
      for (const file of sourceFiles(root)) {
        const source = readFileSync(file, "utf8");
        for (const phrase of banned) {
          expect(source, `${file} contains ${phrase}`).not.toContain(phrase);
        }
      }
    }
  });
});

describe("mapClip mp4 urls", () => {
  it("accepts empty and null urls in twitch_embed and rejects them in self_hosted", () => {
    vi.stubEnv("VIDEO_SOURCE", "");
    vi.stubEnv("NEXT_PUBLIC_VIDEO_SOURCE", "");
    const missing = mapClip(clipRow({ cdn_mp4_url_16x9: null, cdn_mp4_url_9x16: "" }));
    expect(missing.cdnMp4Url16x9).toBe("");
    expect(missing.cdnMp4Url9x16).toBe("");

    vi.stubEnv("VIDEO_SOURCE", "twitch_embed");
    const blank = mapClip(clipRow({ cdn_mp4_url_16x9: "  ", cdn_mp4_url_9x16: null }));
    expect(blank.cdnMp4Url16x9).toBe("");
    expect(blank.cdnMp4Url9x16).toBe("");

    vi.stubEnv("VIDEO_SOURCE", "self_hosted");
    expect(() => mapClip(clipRow({ cdn_mp4_url_16x9: "" }))).toThrow(/missing cdn_mp4_url_16x9/);
    expect(() => mapClip(clipRow({ cdn_mp4_url_16x9: null }))).toThrow(/missing cdn_mp4_url_16x9/);
    expect(() => mapClip(clipRow({ cdn_mp4_url_9x16: "" }))).toThrow(/missing cdn_mp4_url_9x16/);
    expect(() => mapClip(clipRow({ cdn_mp4_url_9x16: null }))).toThrow(/missing cdn_mp4_url_9x16/);
    expect(mapClip(clipRow()).cdnMp4Url16x9).toBe("https://example.test/a.mp4");
    expect(mapClip(clipRow()).cdnMp4Url9x16).toBe("https://example.test/b.mp4");
  });
});

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = path.join(directory, entry);
    if (statSync(fullPath).isDirectory()) return sourceFiles(fullPath);
    return /\.tsx?$/.test(entry) ? [fullPath] : [];
  });
}

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoFrame } from "@/components/video-frame";
import type { VideoView } from "@/lib/view/desk";
import {
  buildTwitchEmbedUrl,
  classifyTwitchSource,
  clientPlaybackFor,
  configuredEmbedParents,
  formatTwitchOffset,
  hostnameFromSiteUrl,
  playbackNotices,
  readVideoSource,
  resolveEmbedParents,
  resolveVideoSource,
} from "@/lib/video-source";

const SECRET_WIDE = "https://cdn.private.test/wide-secret-16x9.mp4";
const SECRET_TALL = "https://cdn.private.test/tall-secret-9x16.mp4";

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
  default: (props: { alt?: string }) => createElement("img", { alt: props.alt ?? "" }),
}));

beforeEach(() => {
  vi.stubEnv("VIDEO_SOURCE", "");
  vi.stubEnv("NEXT_PUBLIC_VIDEO_SOURCE", "");
  vi.stubEnv("TWITCH_EMBED_PARENTS", "");
  vi.stubEnv("SITE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function video(overrides: Partial<VideoView> = {}): VideoView {
  return {
    id: "clip_secret",
    sourcePlatform: "twitch",
    sourceVodId: "2345678901",
    vodOffsetSec: 45,
    cdnMp4Url16x9: SECRET_WIDE,
    cdnMp4Url9x16: SECRET_TALL,
    transcriptJson: { text: "test transcript", words: [] },
    thumbnailUrl: null,
    pillId: null,
    entityId: "ent_test",
    title: "Test video title",
    durationSec: 45,
    caption: "She took the whole timer",
    captionKeyword: "whole",
    sourceRemoved: false,
    live: false,
    isTestData: true,
    person: null,
    whenLabel: "1 h ago",
    ...overrides,
  };
}

function assertNoRenderedFile(value: unknown) {
  const json = JSON.stringify(value);
  expect(json).not.toContain(SECRET_WIDE);
  expect(json).not.toContain(SECRET_TALL);
  expect(json).not.toContain("cdnMp4");
  expect(json).not.toContain("cdn_mp4");
}

describe("VIDEO_SOURCE", () => {
  it("defaults to twitch_embed when unset or blank", () => {
    expect(resolveVideoSource(undefined)).toBe("twitch_embed");
    expect(resolveVideoSource(null)).toBe("twitch_embed");
    expect(resolveVideoSource("")).toBe("twitch_embed");
    expect(resolveVideoSource("   ")).toBe("twitch_embed");
    expect(readVideoSource({})).toBe("twitch_embed");
    expect(readVideoSource({ VIDEO_SOURCE: " " })).toBe("twitch_embed");
  });

  it("accepts the two modes and lets the unprefixed name win", () => {
    expect(readVideoSource({ VIDEO_SOURCE: "twitch_embed" })).toBe("twitch_embed");
    expect(readVideoSource({ VIDEO_SOURCE: "self_hosted" })).toBe("self_hosted");
    expect(readVideoSource({ NEXT_PUBLIC_VIDEO_SOURCE: "self_hosted" })).toBe("self_hosted");
    expect(
      readVideoSource({
        VIDEO_SOURCE: "twitch_embed",
        NEXT_PUBLIC_VIDEO_SOURCE: "self_hosted",
      }),
    ).toBe("twitch_embed");
  });

  it("rejects any other value", () => {
    expect(() => resolveVideoSource("youtube")).toThrow(/VIDEO_SOURCE must be "twitch_embed" or "self_hosted"/);
    expect(() => readVideoSource({ VIDEO_SOURCE: "file" })).toThrow(/Received "file"/);
  });
});

describe("Twitch embed URLs", () => {
  it("formats VOD offsets as XhYmZs", () => {
    expect(formatTwitchOffset(0)).toBe("0h00m00s");
    expect(formatTwitchOffset(45)).toBe("0h00m45s");
    expect(formatTwitchOffset(59.9)).toBe("0h00m59s");
    expect(formatTwitchOffset(4325)).toBe("1h12m05s");
    expect(formatTwitchOffset(-4)).toBe("0h00m00s");
  });

  it("builds a VOD url from a numeric id, a v-prefix, or a videos url", () => {
    expect(classifyTwitchSource("2345678901")).toEqual({ kind: "vod", id: "2345678901" });
    expect(classifyTwitchSource("v2345678901")).toEqual({ kind: "vod", id: "2345678901" });
    expect(classifyTwitchSource("V2345678901")).toEqual({ kind: "vod", id: "2345678901" });
    expect(classifyTwitchSource("https://twitch.tv/videos/2345678901")).toEqual({
      kind: "vod",
      id: "2345678901",
    });
    expect(classifyTwitchSource("https://www.twitch.tv/videos/v2345678901?t=1h2m3s")).toEqual({
      kind: "vod",
      id: "2345678901",
    });
    expect(classifyTwitchSource("https://m.twitch.tv/videos/2345678901")).toEqual({
      kind: "vod",
      id: "2345678901",
    });

    const playback = clientPlaybackFor(video({ vodOffsetSec: 4325 }), {
      source: "twitch_embed",
      parents: ["localhost"],
    });
    assertNoRenderedFile(playback);
    expect(playback).toMatchObject({
      mode: "twitch_embed",
      action: "embed",
      embedKind: "vod",
      id: "2345678901",
      time: "1h12m05s",
      parents: ["localhost"],
    });
    expect(
      buildTwitchEmbedUrl({
        kind: "vod",
        id: "2345678901",
        time: "1h12m05s",
        parents: ["localhost"],
      }),
    ).toBe(
      "https://player.twitch.tv/?video=2345678901&time=1h12m05s&parent=localhost&autoplay=true",
    );
  });

  it("builds a clip url from a slug or a clip url", () => {
    expect(classifyTwitchSource("AwkwardHelplessSalamander")).toEqual({
      kind: "clip",
      id: "AwkwardHelplessSalamander",
    });
    expect(classifyTwitchSource("https://clips.twitch.tv/AwkwardHelplessSalamander")).toEqual({
      kind: "clip",
      id: "AwkwardHelplessSalamander",
    });
    expect(classifyTwitchSource("clips.twitch.tv/Some-Slug_1")).toEqual({
      kind: "clip",
      id: "Some-Slug_1",
    });
    expect(
      classifyTwitchSource("https://www.twitch.tv/somechannel/clip/Some-Slug_1?muted=true"),
    ).toEqual({ kind: "clip", id: "Some-Slug_1" });
    expect(classifyTwitchSource("https://clips.twitch.tv/embed?clip=AwkwardHelplessSalamander")).toEqual({
      kind: "clip",
      id: "AwkwardHelplessSalamander",
    });

    const playback = clientPlaybackFor(video({ sourceVodId: "test-vod-a", vodOffsetSec: 8073 }), {
      source: "twitch_embed",
      parents: ["localhost"],
    });
    assertNoRenderedFile(playback);
    expect(
      buildTwitchEmbedUrl({
        kind: "clip",
        id: "test-vod-a",
        parents: ["localhost"],
      }),
    ).toBe("https://clips.twitch.tv/embed?clip=test-vod-a&parent=localhost&autoplay=true");
  });

  it("resolves one parent, several parents, and the localhost fallback", () => {
    expect(hostnameFromSiteUrl("http://localhost:3000")).toBe("localhost");
    expect(hostnameFromSiteUrl("https://Receipts.Example:443/watch")).toBe("receipts.example");
    expect(configuredEmbedParents({})).toEqual([]);
    expect(resolveEmbedParents({})).toEqual(["localhost"]);
    expect(resolveEmbedParents({ runtimeHostname: "127.0.0.1" })).toEqual(["127.0.0.1"]);
    expect(configuredEmbedParents({ twitchEmbedParents: "localhost" })).toEqual(["localhost"]);
    expect(
      resolveEmbedParents({
        twitchEmbedParents: "localhost, player.example",
        siteUrl: "https://desk.example/home",
        publicSiteUrl: "https://www.receipts.example",
        runtimeHostname: "127.0.0.1",
      }),
    ).toEqual(["localhost", "player.example", "desk.example", "www.receipts.example", "127.0.0.1"]);
    expect(
      resolveEmbedParents({
        twitchEmbedParents: "Desk.Example",
        siteUrl: "https://desk.example",
        runtimeHostname: "desk.example",
      }),
    ).toEqual(["desk.example"]);
    expect(configuredEmbedParents({ twitchEmbedParents: "not a host, ok.example" })).toEqual([
      "ok.example",
    ]);
    expect(
      buildTwitchEmbedUrl({
        kind: "vod",
        id: "2345678901",
        time: "0h00m45s",
        parents: ["localhost", "receipts.example"],
      }),
    ).toBe(
      "https://player.twitch.tv/?video=2345678901&time=0h00m45s&parent=localhost&parent=receipts.example&autoplay=true",
    );
  });
});

describe("VideoFrame playback", () => {
  it("keeps rendered MP4 URLs out of twitch_embed HTML and client props", () => {
    const sample = video();
    const playback = clientPlaybackFor(sample, { source: "twitch_embed", parents: ["localhost"] });
    assertNoRenderedFile(playback);
    const html = renderToStaticMarkup(<VideoFrame video={sample} />);
    expect(html).toContain("<button");
    expect(html).toContain("Play Test video title");
    expect(html).toContain("TWITCH VOD");
    expect(html).not.toContain("<video");
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain(SECRET_WIDE);
    expect(html).not.toContain(SECRET_TALL);
    expect(html).not.toContain("player.twitch.tv");
  });

  it("mounts the Twitch VOD iframe after activation without the rendered file", () => {
    vi.stubEnv("TWITCH_EMBED_PARENTS", "localhost, player.example");
    vi.stubEnv("SITE_URL", "https://desk.example/home");
    const html = renderToStaticMarkup(<VideoFrame video={video()} initialActive />);
    const src = html.match(/src="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
    expect(src).toBe(
      "https://player.twitch.tv/?video=2345678901&time=0h00m45s&parent=localhost&parent=player.example&parent=desk.example&autoplay=true",
    );
    expect(html.toLowerCase()).toContain("allowfullscreen");
    expect(html).toContain('title="Test video title"');
    expect(html).not.toContain(SECRET_WIDE);
    expect(html).not.toContain(SECRET_TALL);
    expect(html).not.toContain("<video");
  });

  it("does not embed a private Twitch video", () => {
    const sample = video({ sourceRemoved: true });
    const playback = clientPlaybackFor(sample, { source: "twitch_embed" });
    expect(playback).toEqual({
      mode: "twitch_embed",
      action: "notice",
      notice: playbackNotices.privateTwitch,
    });
    assertNoRenderedFile(playback);
    const closed = renderToStaticMarkup(<VideoFrame video={sample} />);
    expect(closed).toContain("Original private");
    expect(closed).not.toContain("private or removed");
    expect(closed).not.toContain(SECRET_WIDE);
    const open = renderToStaticMarkup(<VideoFrame video={sample} initialActive />);
    expect(open).toContain("Original private");
    expect(open).toContain(playbackNotices.privateTwitch);
    expect(open).not.toContain("player.twitch.tv");
    expect(open).not.toContain("clips.twitch.tv");
    expect(open).not.toContain("<iframe");
    expect(open).not.toContain(SECRET_WIDE);
    expect(open).not.toContain(SECRET_TALL);
  });

  it("shows a plain notice for Kick and YouTube while embed mode is on", () => {
    for (const sourcePlatform of ["kick", "youtube"] as const) {
      const sample = video({ sourcePlatform, sourceRemoved: false });
      const playback = clientPlaybackFor(sample, { source: "twitch_embed" });
      assertNoRenderedFile(playback);
      expect(playback).toMatchObject({ action: "notice", notice: playbackNotices.notTwitch });
      const html = renderToStaticMarkup(<VideoFrame video={sample} initialActive />);
      expect(html).toContain(playbackNotices.notTwitch);
      expect(html).not.toContain(SECRET_WIDE);
      expect(html).not.toContain("<iframe");
      expect(html).not.toContain("<video");
    }
  });

  it("plays the rendered MP4 after activation in self_hosted mode", () => {
    const sample = video({
      thumbnailUrl: "https://images.example.test/poster.jpg",
    });
    const closed = renderToStaticMarkup(<VideoFrame video={sample} source="self_hosted" />);
    expect(closed).not.toContain(SECRET_WIDE);
    expect(closed).not.toContain("<video");
    const html = renderToStaticMarkup(
      <VideoFrame video={sample} source="self_hosted" initialActive />,
    );
    expect(html).toContain("<video");
    expect(html).toContain("controls");
    expect(html.toLowerCase()).toContain("playsinline");
    expect(html).toContain('preload="none"');
    expect(html).toContain('poster="https://images.example.test/poster.jpg"');
    expect(html).toContain(SECRET_WIDE);
    expect(html).not.toContain(SECRET_TALL);
    expect(html).not.toContain("<iframe");
  });

  it("uses the 9x16 file only when requested, and skips an empty file", () => {
    const tall = renderToStaticMarkup(
      <VideoFrame video={video()} source="self_hosted" file="9x16" initialActive />,
    );
    expect(tall).toContain(SECRET_TALL);
    expect(tall).not.toContain(SECRET_WIDE);

    const missing = video({ cdnMp4Url9x16: "  " });
    const html = renderToStaticMarkup(
      <VideoFrame video={missing} source="self_hosted" file="9x16" initialActive />,
    );
    expect(html).toContain(playbackNotices.missingFile);
    expect(html).not.toContain("<video");
    expect(html).not.toContain(SECRET_WIDE);

    const emptyWide = video({ cdnMp4Url16x9: "" });
    const wide = renderToStaticMarkup(
      <VideoFrame video={emptyWide} source="self_hosted" initialActive />,
    );
    expect(wide).toContain(playbackNotices.missingFile);
    expect(wide).not.toContain(SECRET_TALL);
  });

  it("keeps notice copy editorial", () => {
    for (const notice of Object.values(playbackNotices)) {
      expect(notice.toLowerCase()).not.toContain("clip");
      expect(notice.toLowerCase()).not.toContain("receipt");
    }
  });
});

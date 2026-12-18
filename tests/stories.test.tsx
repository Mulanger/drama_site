import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StoriesDesk } from "@/components/stories-desk";
import type { Clip, DramaPill, Entity } from "@/lib/data/types";
import { groupStoriesByCreator, storyClipEmbedUrl, type StoryCreator } from "@/lib/stories";
import { getStoryCreators } from "@/lib/view/stories";

const SECRET_MP4 = "https://cdn.private.test/wide-secret-16x9.mp4";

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

afterEach(() => {
  vi.unstubAllEnvs();
});

function entity(overrides: Partial<Entity> & Pick<Entity, "id" | "displayName">): Entity {
  return {
    aliases: [],
    twitchHandles: [],
    kickHandles: [],
    ytChannelIds: [],
    xHandles: [],
    cutoutPngUrl: null,
    monogram: "AA",
    tint: "clay",
    channelLabel: "Twitch",
    isTestData: false,
    ...overrides,
  };
}

function pill(overrides: Partial<DramaPill> & Pick<DramaPill, "id" | "slug" | "title">): DramaPill {
  return {
    statusPill: "NEW_DRAMA",
    summaryMd: "",
    heatScore: 1,
    embedding: null,
    lastActivityAt: "2026-12-17T12:00:00.000Z",
    dek: "",
    heatLabel: "New",
    startedAt: "2026-12-17T12:00:00.000Z",
    isTestData: false,
    ...overrides,
  };
}

function clip(overrides: Partial<Clip> & Pick<Clip, "id" | "entityId">): Clip {
  return {
    sourcePlatform: "twitch",
    sourceVodId: "ExampleClipSlug",
    vodOffsetSec: 0,
    cdnMp4Url16x9: SECRET_MP4,
    cdnMp4Url9x16: SECRET_MP4,
    transcriptJson: { text: "secret transcript", words: [] },
    thumbnailUrl: null,
    pillId: null,
    title: overrides.id,
    durationSec: 10,
    caption: "",
    captionKeyword: null,
    sourceRemoved: false,
    live: false,
    isTestData: false,
    ...overrides,
  };
}

describe("story clip embed url", () => {
  it("builds a muted autoplay clip embed for the page hostname", () => {
    expect(storyClipEmbedUrl("FineTenuousOstrich", "receipts.apps.grok.bot")).toBe(
      "https://clips.twitch.tv/embed?clip=FineTenuousOstrich&parent=receipts.apps.grok.bot&autoplay=true&muted=true",
    );
    expect(storyClipEmbedUrl(" ExampleClip ", "HTTPS://Preview.Example/stories")).toBe(
      "https://clips.twitch.tv/embed?clip=ExampleClip&parent=preview.example&autoplay=true&muted=true",
    );
    expect(storyClipEmbedUrl("ExampleClip", "")).toContain("parent=localhost");
    expect(storyClipEmbedUrl("ExampleClip", "localhost")).toContain("parent=localhost");
    expect(storyClipEmbedUrl("ExampleClip", "receipts.apps.grok.bot")).not.toContain(SECRET_MP4);
  });
});

describe("groupStoriesByCreator", () => {
  const amy = entity({
    id: "ent_amy",
    displayName: "Amy",
    monogram: "AMY",
    tint: "lilac",
    twitchHandles: ["@amy"],
    cutoutPngUrl: "https://cdn.example/amy.png",
  });
  const zed = entity({
    id: "ent_zed",
    displayName: "Zed",
    monogram: "ZED",
    tint: "sage",
    kickHandles: ["zed"],
  });
  const quiet = entity({
    id: "ent_quiet",
    displayName: "Quiet",
    isTestData: true,
    twitchHandles: ["quiet"],
  });
  const amyPill = pill({ id: "pill_amy", slug: "amy-story", title: "Amy's story" });
  const zedPill = pill({ id: "pill_zed", slug: "zed-story", title: "Zed's story" });
  const testPill = pill({
    id: "pill_test",
    slug: "hidden-story",
    title: "Hidden story",
    isTestData: true,
  });

  const clips = [
    clip({
      id: "clip_zed",
      entityId: "ent_zed",
      pillId: "pill_zed",
      title: "Zed clip",
      caption: "Zed said it",
      sourceVodId: "ZedSlug",
      thumbnailUrl: "http://cdn.example/insecure.jpg",
    }),
    clip({
      id: "clip_amy_2",
      entityId: "ent_amy",
      pillId: "pill_amy",
      title: "Second",
      caption: "Later",
      sourceVodId: "AmyTwo",
      thumbnailUrl: "https://cdn.example/amy-two.jpg",
    }),
    clip({
      id: "clip_amy_1",
      entityId: "ent_amy",
      pillId: "pill_zed",
      title: "First",
      caption: "Earlier",
      sourceVodId: "AmyOne",
    }),
    clip({ id: "clip_orphan", entityId: "ent_missing", title: "No creator" }),
    clip({ id: "clip_test", entityId: "ent_amy", isTestData: true, title: "Test clip" }),
    clip({
      id: "clip_on_test_pill",
      entityId: "ent_zed",
      pillId: "pill_test",
      title: "On a test story",
    }),
    clip({ id: "clip_quiet", entityId: "ent_quiet", title: "Quiet clip" }),
    clip({ id: "clip_loose", entityId: "ent_amy", pillId: null, title: "Loose clip" }),
  ];

  const input = {
    clips,
    entities: [zed, quiet, amy],
    pills: [zedPill, amyPill, testPill],
  };

  it("groups live clips by creator and joins each clip to its story", () => {
    const creators = groupStoriesByCreator({ ...input, excludeTestData: true });
    expect(creators.map((creator) => creator.displayName)).toEqual(["Amy", "Zed"]);
    expect(creators.map((creator) => creator.id)).not.toContain("ent_quiet");

    const amyStories = creators[0];
    expect(amyStories?.handle).toBe("amy");
    expect(amyStories?.monogram).toBe("AMY");
    expect(amyStories?.tint).toBe("lilac");
    expect(amyStories?.avatarUrl).toBe("https://cdn.example/amy.png");
    expect(amyStories?.clips.map((item) => item.id)).toEqual([
      "clip_amy_2",
      "clip_amy_1",
      "clip_loose",
    ]);
    expect(amyStories?.clips[0]).toMatchObject({
      storySlug: "amy-story",
      storyTitle: "Amy's story",
      thumbnailUrl: "https://cdn.example/amy-two.jpg",
      sourceVodId: "AmyTwo",
    });
    expect(amyStories?.clips[1]).toMatchObject({
      storySlug: "zed-story",
      storyTitle: "Zed's story",
    });
    expect(amyStories?.clips[2]).toMatchObject({
      storySlug: null,
      storyTitle: "Loose clip",
    });

    const zedStories = creators[1];
    expect(zedStories?.handle).toBe("zed");
    expect(zedStories?.clips.map((item) => item.id)).toEqual(["clip_zed"]);
    expect(zedStories?.clips[0]?.thumbnailUrl).toBeNull();

    const serialized = JSON.stringify(creators);
    expect(serialized).not.toContain(SECRET_MP4);
    expect(serialized).not.toContain("cdnMp4");
    expect(serialized).not.toContain("secret transcript");
    expect(serialized).not.toContain("clip_test");
    expect(serialized).not.toContain("hidden-story");
    expect(serialized).not.toContain("Quiet");
  });

  it("keeps fixture rows when test data is allowed", () => {
    const creators = groupStoriesByCreator({ ...input, excludeTestData: false });
    expect(creators.map((creator) => creator.displayName)).toEqual(["Amy", "Quiet", "Zed"]);
    const ids = creators.flatMap((creator) => creator.clips.map((item) => item.id));
    expect(ids).toContain("clip_test");
    expect(ids).toContain("clip_on_test_pill");
    expect(ids).toContain("clip_quiet");
  });
});

describe("stories desk", () => {
  const creators: StoryCreator[] = [
    {
      id: "ent_amy",
      displayName: "Amy",
      handle: "amy",
      monogram: "AMY",
      tint: "clay",
      avatarUrl: null,
      clips: [
        {
          id: "clip_1",
          title: "First clip",
          caption: "A caption",
          thumbnailUrl: null,
          sourceVodId: "AmySlug",
          storySlug: "amy-story",
          storyTitle: "Amy's story",
        },
      ],
    },
  ];

  it("renders a creator row and leaves the player closed", () => {
    const html = renderToStaticMarkup(<StoriesDesk creators={creators} />);
    expect(html).toContain("Stories");
    expect(html).toContain("Amy");
    expect(html).toContain("AMY");
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain(SECRET_MP4);
    expect(html).not.toContain("receipt");
  });

  it("renders an empty state when nobody has a clip", () => {
    const html = renderToStaticMarkup(<StoriesDesk creators={[]} />);
    expect(html).toContain("No clips yet");
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("<ul");
  });

  it("loads the fixture graph without private file urls", async () => {
    vi.stubEnv("DATA_SOURCE", "fixtures");
    const loaded = await getStoryCreators();
    expect(loaded.map((creator) => creator.displayName)).toEqual([
      "Test Creator A",
      "Test Creator B",
      "Test Creator D",
      "Test Creator E",
    ]);
    expect(loaded[0]?.clips.map((item) => item.storySlug)).toEqual([
      "test-creator-a-vs-test-creator-b",
      "test-creator-a-vs-test-creator-b",
    ]);
    const serialized = JSON.stringify(loaded);
    expect(serialized).not.toContain(".mp4");
    expect(serialized).not.toContain("cdnMp4");
  });
});

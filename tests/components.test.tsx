import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MatchupHero } from "@/components/matchup-hero";
import { buttonVariants } from "@/components/ui/button";
import { ArticleRow } from "@/components/article-row";
import { cn } from "@/lib/utils";
import { HeatBoard } from "@/components/heat-board";
import { PairPill } from "@/components/pair-pill";
import { StatusPill, statusLabel } from "@/components/status-pill";
import { VideoFrame } from "@/components/video-frame";
import { dramaStatuses } from "@/lib/data/types";
import { heatTone, platformChip } from "@/lib/format";
import { getHomeDesk } from "@/lib/view/desk";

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

describe("class merging", () => {
  it("keeps a type size and a text colour together", () => {
    const merged = cn("bg-ink text-surface", "text-nav");
    expect(merged).toContain("text-surface");
    expect(merged).toContain("text-nav");
    const hero = cn("text-surface", "text-stat");
    expect(hero).toContain("text-surface");
    expect(hero).toContain("text-stat");
    const letter = cn("text-monogram", "text-tint-clay-mark");
    expect(letter).toContain("text-monogram");
    expect(letter).toContain("text-tint-clay-mark");
  });

  it("leaves the alerts label white on the ink pill", () => {
    const html = renderToStaticMarkup(
      <button className={cn(buttonVariants())}>Get alerts</button>,
    );
    expect(html).toContain("Get alerts");
    expect(html).toContain("text-surface");
    expect(html).toContain("bg-ink");
    expect(html).toContain("text-nav");
  });

  it("keeps VS white and the cropped initials large", () => {
    const html = renderToStaticMarkup(
      <MatchupHero
        size="lead"
        people={[
          {
            id: "a",
            displayName: "Test Creator A",
            aliases: [],
            twitchHandles: [],
            kickHandles: [],
            ytChannelIds: [],
            xHandles: [],
            cutoutPngUrl: null,
            monogram: "A",
            tint: "clay",
            channelLabel: "Twitch",
            isTestData: true,
          },
          {
            id: "b",
            displayName: "Test Creator B",
            aliases: [],
            twitchHandles: [],
            kickHandles: [],
            ytChannelIds: [],
            xHandles: [],
            cutoutPngUrl: null,
            monogram: "B",
            tint: "periwinkle",
            channelLabel: "Kick",
            isTestData: true,
          },
        ]}
      />,
    );
    expect(html).toContain(">VS<");
    expect(html).toContain("text-surface");
    expect(html).toContain("text-monogram");
    expect(html).toContain(">A<");
    expect(html).toContain(">B<");
  });
});

describe("status and pair pills", () => {
  it("names every status and keeps pair pills pointed at a hub", () => {
    for (const status of dramaStatuses) {
      const html = renderToStaticMarkup(<StatusPill status={status} />);
      expect(html).toContain(statusLabel(status));
    }
    const pair = renderToStaticMarkup(
      <PairPill href="/drama/test-creator-a-vs-test-creator-b" status="NEW_RESPONSE" label="Test Creator A vs Test Creator B" />,
    );
    expect(pair).toContain('href="/drama/test-creator-a-vs-test-creator-b"');
    expect(pair).toContain("New response");
  });
});

describe("video frame", () => {
  it("shows the platform, the VOD timestamp, and the removed-source flag", async () => {
    const desk = await getHomeDesk();
    const removed = desk.videos.find((video) => video.sourceRemoved);
    expect(removed).toBeTruthy();
    const html = renderToStaticMarkup(<VideoFrame video={removed!} href={`/videos/${removed!.id}`} />);
    expect(html).toContain(platformChip(removed!.sourcePlatform, removed!.vodOffsetSec, removed!.live));
    expect(html).toContain("Original private");
    expect(html).toContain("<button");
    expect(html).not.toContain("<video");
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain(removed!.cdnMp4Url16x9);
    expect(html).not.toContain(removed!.cdnMp4Url9x16);
  });
});

describe("heat board", () => {
  it("uses signal at 75, ink below that, and the cooling bar when a story is quiet", async () => {
    expect(heatTone(91, "NEW_RESPONSE")).toBe("signal");
    expect(heatTone(62, "NEW_DRAMA")).toBe("ink");
    expect(heatTone(41, "COOLING")).toBe("cooling");
    const desk = await getHomeDesk();
    const html = renderToStaticMarkup(<HeatBoard pills={desk.heat} />);
    expect(html).toContain("bg-signal");
    expect(html).toContain("bg-ink");
    expect(html).toContain("bg-heat-cool");
    expect(html).toContain("Test Creator E");
  });
});

describe("article row", () => {
  it("shows a publish time and a corrections link", async () => {
    const desk = await getHomeDesk();
    const article = desk.stories[0];
    expect(article).toBeTruthy();
    const html = renderToStaticMarkup(<ArticleRow article={article!} />);
    expect(html).toContain(article!.whenLabel);
    expect(html).toContain('href="/corrections"');
    expect(html).not.toContain("pending fixture");
  });
});

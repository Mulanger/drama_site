import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ArticleRow } from "@/components/article-row";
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
    expect(html).toContain("preload=\"none\"");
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

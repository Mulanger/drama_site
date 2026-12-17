import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArticleRow } from "@/components/article-row";
import { FollowBand } from "@/components/follow-band";
import { HeatBoard } from "@/components/heat-board";
import { MatchupHero } from "@/components/matchup-hero";
import { MobileNav } from "@/components/mobile-nav";
import { PairPill } from "@/components/pair-pill";
import { Poll } from "@/components/poll";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StatusPill } from "@/components/status-pill";
import { StoryCard } from "@/components/story-card";
import { StorySoFar } from "@/components/story-so-far";
import { TimelineEvent } from "@/components/timeline-event";
import { VideoFrame } from "@/components/video-frame";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/lib/data/cache-policy";
import { isSupabaseSource } from "@/lib/data/source-mode";
import { dramaStatuses } from "@/lib/data/types";
import { getHomeDesk, getHubDesk } from "@/lib/view/desk";

async function loadKit() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  const desk = await getHomeDesk();
  const hub = await getHubDesk("test-creator-a-vs-test-creator-b");
  return { desk, hub };
}

export const metadata: Metadata = {
  title: "Component kit",
  robots: { index: false, follow: false },
};

async function KitBody() {
  const { desk, hub } = await loadKit();
  const lead = desk.lead;
  const video = desk.videos.find((item) => item.sourceRemoved) ?? desk.videos[0];

  return (
    <div className="flex flex-col gap-12 bg-paper p-8">
      <section data-testid="status-pills" className="flex flex-wrap gap-3 bg-paper p-4">
        {dramaStatuses.map((status) => (
          <StatusPill key={status} status={status} />
        ))}
      </section>
      <section data-testid="pair-pills" className="flex flex-wrap gap-3 p-4">
        {desk.rightNow.map((pill) => (
          <PairPill key={pill.id} href={`/drama/${pill.slug}`} status={pill.statusPill} label={pill.pairLabel} />
        ))}
      </section>
      {lead ? (
        <section data-testid="matchup-hero" className="max-w-3xl">
          <MatchupHero people={lead.people} href={`/drama/${lead.pill.slug}`} />
        </section>
      ) : null}
      {video ? (
        <section data-testid="video-frame" className="max-w-md">
          <VideoFrame video={video} href={`/videos/${video.id}`} showMeta />
        </section>
      ) : null}
      <section data-testid="heat-board" className="max-w-sm">
        <HeatBoard pills={desk.heat} />
      </section>
      {hub ? (
        <section data-testid="timeline-event" className="max-w-3xl bg-paper">
          <ol>
            <TimelineEvent item={hub.events[hub.events.length - 1]!} />
          </ol>
        </section>
      ) : null}
      {lead ? (
        <section data-testid="story-card" className="max-w-3xl">
          <StoryCard article={lead} />
        </section>
      ) : null}
      {desk.stories[0] ? (
        <section data-testid="article-row" className="max-w-3xl">
          <ArticleRow article={desk.stories[0]} />
        </section>
      ) : null}
      {desk.storySoFar ? (
        <section data-testid="story-so-far" className="max-w-sm">
          <StorySoFar pill={desk.storySoFar.pill} events={desk.storySoFar.events} />
        </section>
      ) : null}
      {hub?.poll ? (
        <section data-testid="poll" className="max-w-sm">
          <Poll poll={hub.poll} />
        </section>
      ) : null}
      <section data-testid="follow-band">
        <FollowBand />
      </section>
      <section data-testid="header">
        <SiteHeader pathname="/" />
      </section>
      <section data-testid="footer">
        <SiteFooter />
      </section>
      <section data-testid="mobile-nav" className="relative h-mobile-nav max-w-sm">
        <MobileNav pathname="/" contained />
      </section>
    </div>
  );
}

async function LiveKit() {
  await connection();
  return KitBody();
}

export default function KitPage() {
  if (!isSupabaseSource()) return <KitBody />;
  return (
    <Suspense fallback={null}>
      <LiveKit />
    </Suspense>
  );
}

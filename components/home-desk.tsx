import Link from "next/link";
import { ArticleRow } from "@/components/article-row";
import { FollowBand } from "@/components/follow-band";
import { HeatBoard } from "@/components/heat-board";
import { PairPill } from "@/components/pair-pill";
import { StatusPill } from "@/components/status-pill";
import { StoryCard } from "@/components/story-card";
import { StorySoFar } from "@/components/story-so-far";
import { PillLiveProvider } from "@/components/pill-live";
import { VideoFrame } from "@/components/video-frame";
import { savedSourceNote } from "@/lib/format";
import type { HomeDesk } from "@/lib/view/desk";
import { correctionsHrefFor } from "@/lib/view/desk";

export function HomeDeskView({
  desk,
  live = false,
  supabaseUrl = "",
  supabaseAnonKey = "",
}: {
  desk: HomeDesk;
  live?: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}) {
  return (
    <PillLiveProvider enabled={live} url={supabaseUrl} anonKey={supabaseAnonKey}>
    <div>
      {desk.chrome.testData ? (
        <p className="sr-only">Every name and number on this page is test data.</p>
      ) : null}
      <div className="mx-auto flex max-w-page gap-2.5 overflow-x-auto px-page-mobile pt-5 md:flex-wrap md:items-center md:overflow-visible md:px-page">
        <span className="me-1 hidden text-label text-quiet md:inline">Right now</span>
        {desk.rightNow.map((pill) => (
          <PairPill
            key={pill.id}
            pillId={pill.id}
            href={`/drama/${pill.slug}`}
            status={pill.statusPill}
            label={pill.pairLabel}
            short
          />
        ))}
      </div>

      <section className="mx-auto mt-4 max-w-page px-page-mobile md:hidden">
        {desk.lead ? <StoryCard article={desk.lead} size="mobile" /> : null}
      </section>

      <section className="mx-auto mt-3.5 hidden max-w-page flex-wrap gap-5 px-page md:flex">
        <div className="min-w-0 flex-1 basis-lead">
          {desk.lead ? <StoryCard article={desk.lead} /> : null}
        </div>
        <div className="flex min-w-0 flex-1 basis-72 flex-col gap-5">
          {desk.sideVideo ? (
            <SideVideo video={desk.sideVideo} />
          ) : null}
          {desk.sideStory ? (
            <article className="flex flex-1 flex-col gap-3 rounded-card border border-rule bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={desk.sideStory.pill.statusPill} />
                <span className="text-meta text-quiet">{desk.sideStory.people.map((person) => person.displayName).join(" vs ")}</span>
              </div>
              <h2 className="text-title">
                <Link href={`/news/${desk.sideStory.slug}`} className="hover:text-signal">
                  {desk.sideStory.title}
                </Link>
              </h2>
              <p className="text-ui text-copy">{desk.sideStory.dek}</p>
              <span className="mt-auto text-meta-sm text-quiet">
                {desk.sideStory.platformLabel} · {desk.sideStory.whenLabel} · {desk.sideStory.readMinutes} min read ·{" "}
                <Link href={correctionsHrefFor(desk.sideStory.correctionsUrl)} className="font-medium text-ink underline">
                  Corrections
                </Link>
              </span>
            </article>
          ) : null}
        </div>
        <div className="min-w-0 flex-1 basis-72">
          <HeatBoard pills={desk.heat} />
        </div>
      </section>

      <section aria-labelledby="videos" className="mx-auto max-w-page px-page-mobile pt-6 md:px-page md:pt-16">
        <div className="mb-4 flex items-end justify-between gap-4 md:mb-6">
          <div className="flex max-w-xl flex-col gap-1.5">
            <h2 id="videos" className="text-title md:text-section">
              Latest videos
            </h2>
            <p className="hidden text-subhead text-muted md:block">
              Videos cut from the source VOD, with the context around them, and kept so they stay up when the original does not.
            </p>
          </div>
          <Link href="/videos" className="inline-flex h-11 items-center text-meta font-medium md:text-nav">
            {desk.videos.length > 0 ? "All videos" : "See all"}
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto md:grid md:grid-cols-4 md:gap-5 md:overflow-visible">
          {desk.videos.map((video) => (
            <div key={video.id} className="w-56 shrink-0 md:w-auto">
              <VideoFrame video={video} href={`/videos/${video.id}`} showMeta />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto flex max-w-page flex-wrap items-start gap-10 px-page-mobile pt-16 md:px-page">
        <div className="min-w-0 flex-[2] basis-copy">
          <h2 className="text-section">Latest</h2>
          <div className="mt-3">
            {desk.stories.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </div>
          <Link href="/archive" className="mt-3 inline-flex h-11 items-center text-nav">
            More stories
          </Link>
        </div>
        {desk.storySoFar ? (
          <div className="min-w-0 flex-1 basis-80">
            <StorySoFar pill={desk.storySoFar.pill} events={desk.storySoFar.events} />
          </div>
        ) : null}
      </section>
      <FollowBand />
    </div>
    </PillLiveProvider>
  );
}

function SideVideo({ video }: { video: NonNullable<HomeDesk["sideVideo"]> }) {
  const note = savedSourceNote(video.sourceRemoved);
  return (
    <div className="rounded-card border border-rule bg-surface p-2.5">
      <VideoFrame video={video} radius="video-tight" />
      <Link
        href={`/videos/${video.id}`}
        className="mt-3 flex flex-col gap-2 px-2 pb-2 text-ink hover:text-signal"
      >
        {note ? (
          <span className="inline-flex items-center gap-1.5 text-meta-sm font-medium text-quiet">
            {note}
          </span>
        ) : null}
        <span className="text-card-title text-ink">{video.title}</span>
      </Link>
    </div>
  );
}

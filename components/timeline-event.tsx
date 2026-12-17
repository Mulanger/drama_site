import Link from "next/link";
import type { TimelineItem } from "@/lib/view/desk";
import { formatClock, formatDay, formatDuration, platformName } from "@/lib/format";
import { correctionsHrefFor } from "@/lib/view/desk";
import { VideoFrame } from "@/components/video-frame";
import { cn } from "@/lib/utils";

const kindLabel: Record<TimelineItem["eventType"], string> = {
  SPARK: "Spark",
  RESPONSE: "Response",
  CLIP: "Video",
  ARTICLE: "Our coverage",
};

const kindClass: Record<TimelineItem["eventType"], string> = {
  SPARK: "text-signal",
  RESPONSE: "text-reply",
  CLIP: "text-ink",
  ARTICLE: "text-archived-ink",
};

export function TimelineEvent({ item }: { item: TimelineItem }) {
  return (
    <li id={item.latest ? "latest" : undefined} className="flex gap-4">
      <div className="w-20 shrink-0 pt-px text-right">
        <span className="block text-meta font-semibold">{item.latest ? "Today" : formatDay(item.occurredAt)}</span>
        <span className="text-meta-sm text-quiet">{formatClock(item.occurredAt)}</span>
      </div>
      <div className="flex w-3.5 shrink-0 flex-col items-center">
        <Dot item={item} />
        {item.latest ? null : <span className="mt-1.5 w-0.5 flex-1 bg-rule" />}
      </div>
      <div className={cn("flex min-w-0 flex-1 flex-col gap-2", item.latest ? "" : "pb-10")}>
        <span className={cn("text-label", item.latest ? "text-signal" : kindClass[item.eventType])}>
          {item.latest ? "Latest" : kindLabel[item.eventType]}
        </span>
        {item.eventType === "ARTICLE" && item.article ? (
          <Link
            href={`/news/${item.article.slug}`}
            className="flex max-w-xl flex-col gap-2 rounded-2xl border border-rule bg-surface px-5 py-5 hover:text-signal"
          >
            <span className="text-event-title text-ink">{item.article.title}</span>
            <span className="text-ui text-copy">{item.article.dek}</span>
            <span className="text-meta-sm text-quiet">
              {item.article.byline} · {item.article.whenLabel} · {item.article.readMinutes} min read
            </span>
            <Link href={correctionsHrefFor(item.article.correctionsUrl)} className="text-meta-sm font-medium text-ink underline">
              Corrections
            </Link>
          </Link>
        ) : (
          <>
            <h3 className="text-event-title text-ink">{item.headline}</h3>
            <p className="text-ui text-copy">{item.summary}</p>
            {item.clip ? (
              item.eventType === "RESPONSE" ? (
                <Link
                  href={`/videos/${item.clip.id}`}
                  className="inline-flex items-center gap-3 self-start rounded-pill border border-rule bg-surface py-1.5 ps-1.5 pe-4 text-meta hover:text-signal"
                >
                  <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-video text-surface">
                    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
                      <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
                    </svg>
                  </span>
                  Watch the video · {formatDuration(item.clip.durationSec)} · {platformName(item.clip.sourcePlatform)} VOD {platformStamp(item.clip.vodOffsetSec)}
                </Link>
              ) : (
                <VideoFrame video={item.clip} href={`/videos/${item.clip.id}`} />
              )
            ) : null}
            {item.eventType === "RESPONSE" && !item.clip ? (
              <span className="text-meta-sm font-medium text-quiet">Kick · live · test fixture</span>
            ) : null}
            {item.latest ? (
              <span className="text-meta-sm font-medium text-quiet">Test accounts · 4 posts</span>
            ) : null}
          </>
        )}
      </div>
    </li>
  );
}

function platformStamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remain = seconds % 60;
  return `${hours}:${String(minutes).padStart(2, "0")}:${String(remain).padStart(2, "0")}`;
}

function Dot({ item }: { item: TimelineItem }) {
  if (item.latest) {
    return <span aria-hidden className="mt-1 size-3.5 shrink-0 rounded-full bg-signal halo-signal" />;
  }
  if (item.eventType === "ARTICLE") {
    return <span aria-hidden className="mt-1 size-3.5 shrink-0 rounded-full border-2 border-timeline bg-surface" />;
  }
  const color =
    item.eventType === "RESPONSE" ? "bg-reply" : item.eventType === "CLIP" ? "bg-ink" : "bg-signal";
  return <span aria-hidden className={cn("mt-1 size-3.5 shrink-0 rounded-full", color)} />;
}

export function MiniTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="mt-1 flex flex-col">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3.5">
          <div className="flex w-2.5 flex-col items-center">
            <span
              aria-hidden
              className={cn(
                "mt-1 size-2.5 shrink-0 rounded-full",
                item.latest ? "bg-signal halo-signal" : item.eventType === "RESPONSE" ? "bg-reply" : item.eventType === "CLIP" ? "bg-ink" : "bg-signal",
              )}
            />
            {item.latest ? null : <span className="mt-1 w-0.5 flex-1 bg-rule" />}
          </div>
          <div className={cn("flex flex-col gap-0.5", item.latest ? "" : "pb-4")}>
            <span className="text-meta-sm font-medium text-quiet">
              {formatDay(item.occurredAt)} {formatClock(item.occurredAt)} · {item.latest ? "Latest" : kindLabel[item.eventType]}
            </span>
            <span className="text-nav text-ink">{item.headline}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

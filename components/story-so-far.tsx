import Link from "next/link";
import { MiniTimeline } from "@/components/timeline-event";
import { formatStarted } from "@/lib/format";
import type { PillView, TimelineItem } from "@/lib/view/desk";

export function StorySoFar({
  pill,
  events,
  quoteCount,
}: {
  pill: PillView;
  events: TimelineItem[];
  paragraphs?: string[];
  quoteCount?: number;
}) {
  return (
    <aside aria-labelledby="sofar" className="flex flex-col gap-4 rounded-card border border-rule bg-surface p-6">
      <span className="text-label text-signal">The story so far</span>
      <h2 id="sofar" className="text-story-title text-ink">
        {pill.pairLabel}
      </h2>
      <p className="text-ui text-copy">{pill.dek}</p>
      {formatStarted(pill.startedAt) ? (
        <p className="text-meta-sm text-quiet">Started {formatStarted(pill.startedAt)}</p>
      ) : null}
      <MiniTimeline items={events} />
      <Link
        href={`/drama/${pill.slug}`}
        className="mt-1 flex h-12 items-center justify-center gap-2 rounded-pill bg-ink text-nav text-surface hover:bg-ink/90"
      >
        Open the drama hub
        <Arrow />
      </Link>
      {quoteCount ? (
        <p className="text-meta-sm text-quiet">Checked against {quoteCount} transcripts.</p>
      ) : null}
    </aside>
  );
}

export function StorySoFarFull({
  paragraphs,
  quoteCount,
}: {
  paragraphs: string[];
  quoteCount: number;
}) {
  return (
    <section id="story" aria-labelledby="story-h" className="flex flex-col gap-4 rounded-card border border-rule bg-surface px-8 py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="story-h" className="text-wordmark-footer font-semibold text-ink">
          The story so far
        </h2>
        <span className="text-meta-sm text-quiet">Rewritten after every new event</span>
      </div>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 24)} className="text-story text-lede">
          {paragraph}
        </p>
      ))}
      <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule-soft pt-4 text-meta text-copy">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <Shield />
          Every quote checked against {quoteCount} transcripts
        </span>
        <span>No corrections</span>
        <Link href="/corrections" className="font-medium text-ink underline">
          How we verify
        </Link>
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function Shield() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="text-verified">
      <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

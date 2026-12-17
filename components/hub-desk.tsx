import Link from "next/link";
import { MatchupHero } from "@/components/matchup-hero";
import { PairPill } from "@/components/pair-pill";
import { Poll } from "@/components/poll";
import { StatusPill } from "@/components/status-pill";
import { StorySoFarFull } from "@/components/story-so-far";
import { TimelineEvent } from "@/components/timeline-event";
import { formatStarted, resolveStartedAt } from "@/lib/format";
import { tintClasses } from "@/lib/tints";
import type { HubDesk } from "@/lib/view/desk";
import { correctionsHrefFor } from "@/lib/view/desk";

export function HubDeskView({ desk }: { desk: HubDesk }) {
  const { pill } = desk;
  return (
    <div>
      {pill.isTestData ? <p className="sr-only">This drama hub is test data.</p> : null}
      <section className="mx-auto max-w-page px-page-mobile pt-5 md:px-page">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-meta text-quiet">
          <Link href="/" className="hover:text-signal">Home</Link>
          <span aria-hidden>/</span>
          <span className="font-medium text-ink">{pill.pairLabel}</span>
        </nav>
        <div className="flex flex-wrap overflow-hidden rounded-hero border border-rule bg-surface">
          <div className="flex min-w-0 flex-1 basis-copy flex-col gap-5 px-6 py-8 md:px-11 md:py-10">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusPill status={pill.statusPill} />
              <span className="inline-flex h-7 items-center rounded-pill border border-rule px-3 text-meta-sm font-semibold">
                Heat <span className="ms-1 text-signal">{pill.heatScore}</span>
              </span>
              <span className="text-meta text-quiet">Updated {pill.whenLabel}</span>
            </div>
            <div className="flex flex-col gap-3">
              <h1 className="text-headline md:text-display">{pill.pairLabel}</h1>
              <p className="max-w-xl text-dek text-copy">{pill.dek}</p>
            </div>
            <dl className="mt-1 grid grid-cols-2 gap-4 md:flex md:flex-wrap">
              <Stat label="Started" value={formatStarted(resolveStartedAt(pill.startedAt, desk.events))} />
              <Stat label="Events" value={String(desk.events.length)} />
              <Stat label="Videos" value={String(desk.videos.length)} />
              <Stat label="Articles" value={String(desk.articles.length)} last />
            </dl>
            <div className="mt-1 flex flex-wrap gap-2.5">
              <a href="#alerts" className="inline-flex h-12 items-center gap-2 rounded-pill bg-ink px-6 text-nav text-surface">
                Follow this feud
              </a>
              <Link href="/contact" className="inline-flex h-12 items-center rounded-pill border border-rule px-5 text-nav">
                Share
              </Link>
            </div>
          </div>
          <div className="min-h-80 min-w-0 flex-1 basis-rail">
            <MatchupHero people={pill.people} size="hub" />
          </div>
        </div>
      </section>

      <nav aria-label="On this page" className="mx-auto max-w-page px-page-mobile pt-6 md:px-page">
        <div className="flex flex-wrap gap-x-8 border-b border-rule text-subhead">
          <a href="#story" className="border-b-2 border-ink py-3.5">The story so far</a>
          <a href="#timeline" className="inline-flex items-center gap-2 py-3.5 text-muted">
            Timeline <Count n={desk.events.length} />
          </a>
          <a href="#hub-videos" className="inline-flex items-center gap-2 py-3.5 text-muted">
            Videos <Count n={desk.videos.length} />
          </a>
          <a href="#coverage" className="inline-flex items-center gap-2 py-3.5 text-muted">
            Coverage <Count n={desk.articles.length} />
          </a>
        </div>
      </nav>

      <div className="mx-auto flex max-w-page flex-wrap items-start gap-10 px-page-mobile pt-8 md:px-page">
        <div className="flex min-w-0 flex-[2] basis-lead flex-col gap-14">
          <StorySoFarFull paragraphs={desk.paragraphs} quoteCount={desk.quoteCount} />
          <section id="timeline" aria-labelledby="tl-h">
            <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="tl-h" className="text-section">How it happened</h2>
              <a href="#latest" className="inline-flex h-11 items-center text-nav">
                Jump to latest
              </a>
            </div>
            <ol>
              {desk.events.map((item) => (
                <TimelineEvent key={item.id} item={item} />
              ))}
            </ol>
          </section>
        </div>
        <aside className="flex min-w-0 flex-1 basis-80 flex-col gap-5">
          <section aria-labelledby="who-h" className="rounded-card border border-rule bg-surface px-5 pt-5">
            <h2 id="who-h" className="mb-1.5 text-card-title">Who&apos;s involved</h2>
            <ul>
              {pill.people.map((person) => {
                const tint = tintClasses(person.tint);
                return (
                  <li key={person.id} className="flex items-center gap-3.5 border-t border-rule-soft py-3">
                    <span aria-hidden className={`flex size-12 items-center justify-center rounded-full text-stat ${tint.bg} ${tint.ink}`}>
                      {person.monogram}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-subhead font-semibold">{person.displayName}</span>
                      <span className="text-meta-sm text-quiet">{person.channelLabel}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
          {desk.poll ? <Poll poll={desk.poll} /> : null}
          <section id="coverage" aria-labelledby="cov-h" className="rounded-card border border-rule bg-surface px-5 pt-5">
            <h2 id="cov-h" className="mb-1.5 text-card-title">Coverage</h2>
            <ul>
              {desk.articles.map((article) => (
                <li key={article.id} className="flex flex-col gap-1 border-t border-rule-soft py-3.5">
                  <Link href={`/news/${article.slug}`} className="text-subhead font-semibold hover:text-signal">
                    {article.title}
                  </Link>
                  <span className="text-meta-sm text-quiet">
                    {article.whenLabel} · {article.readMinutes} min read ·{" "}
                    <Link href={correctionsHrefFor(article.correctionsUrl)} className="font-medium text-ink underline">
                      Corrections
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          {desk.related.length > 0 ? (
            <section className="flex flex-col gap-3 px-1">
              <h2 className="text-meta font-semibold tracking-wide text-quiet uppercase">Earlier feuds</h2>
              <div className="flex flex-wrap gap-2">
                {desk.related.map((item) => (
                  <PairPill key={item.id} href={`/drama/${item.slug}`} status={item.statusPill} label={item.pairLabel} />
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={last ? "flex flex-col gap-0.5" : "flex flex-col gap-0.5 md:me-7 md:border-r md:border-rule md:pe-7"}>
      <dt className="text-label text-quiet">{label}</dt>
      <dd className="text-stat">{value}</dd>
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <span className="rounded-pill bg-rule-soft px-2 py-0.5 text-pill text-copy">{n}</span>;
}

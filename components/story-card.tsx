import Link from "next/link";
import { MatchupHero } from "@/components/matchup-hero";
import { StatusPill } from "@/components/status-pill";
import { formatFeudDay } from "@/lib/format";
import type { ArticleView } from "@/lib/view/desk";
import { correctionsHrefFor } from "@/lib/view/desk";
import { cn } from "@/lib/utils";

export function StoryCard({
  article,
  size = "lead",
}: {
  article: ArticleView;
  size?: "lead" | "mobile";
}) {
  const title = <Highlighted text={article.title} word={article.highlight} />;
  const day = formatFeudDay(article.pill.startedAt);
  const names = article.people.map((person) => person.displayName).join(" vs ");
  const leadMeta = [names, day].filter(Boolean).join(" · ");
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden border border-rule bg-surface",
        size === "mobile" ? "rounded-mobile-card" : "rounded-card",
      )}
    >
      <MatchupHero
        people={article.people}
        href={`/drama/${article.pill.slug}`}
        size={size === "mobile" ? "mobile" : "lead"}
      />
      <div className={cn("flex flex-1 flex-col gap-3", size === "mobile" ? "px-4 py-4" : "px-8 pt-6 pb-7")}>
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusPill status={article.pill.statusPill} compact={size === "mobile"} />
          <span className="text-meta text-quiet">
            {size === "mobile" ? day : leadMeta}
          </span>
        </div>
        <h1 className={size === "mobile" ? "text-mobile-headline" : "text-headline"}>
          <Link href={`/news/${article.slug}`} className="text-ink hover:text-signal">
            {title}
          </Link>
        </h1>
        {size === "lead" ? <p className="text-body text-copy">{article.dek}</p> : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-meta text-quiet">
          {size === "lead" ? (
            <span>
              {article.byline} · {article.whenLabel} · {article.readMinutes} min read ·{" "}
              <Link href={correctionsHrefFor(article.correctionsUrl)} className="font-medium text-ink underline">
                Corrections
              </Link>
            </span>
          ) : (
            <span>
              {article.whenLabel} · {article.videoCount} videos · {article.eventCount} events ·{" "}
              <Link href={correctionsHrefFor(article.correctionsUrl)} className="font-medium text-ink underline">
                Corrections
              </Link>
            </span>
          )}
          {size === "lead" ? (
            <span className="inline-flex gap-4 font-medium text-ink">
              <span>{article.videoCount} videos</span>
              <span>{article.eventCount} timeline events</span>
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function Highlighted({ text, word }: { text: string; word: string | null }) {
  if (!word) return text;
  const index = text.toLowerCase().indexOf(word.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-chip bg-signal px-2 text-surface">{text.slice(index, index + word.length)}</mark>
      {text.slice(index + word.length)}
    </>
  );
}

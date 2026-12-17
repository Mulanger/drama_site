import Link from "next/link";
import { MatchupHero } from "@/components/matchup-hero";
import { StatusPill } from "@/components/status-pill";
import type { ArticleView } from "@/lib/view/desk";
import { correctionsHrefFor } from "@/lib/view/desk";
import { tintClasses } from "@/lib/tints";

export function ArticleRow({ article }: { article: ArticleView }) {
  const [first, second] = article.people;
  return (
    <article className="flex flex-wrap gap-x-6 gap-y-4 border-t border-rule py-5">
      {article.people.length >= 2 && first && second ? (
        <div className="relative h-28 w-44 overflow-hidden rounded-video-tight">
          <MatchupHero people={article.people} size="row" />
        </div>
      ) : (
        <SoloThumb article={article} />
      )}
      <div className="flex min-w-0 flex-1 basis-72 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={article.pill.statusPill} compact />
          <span className="text-meta-sm font-medium text-quiet">
            {article.people.map((person) => person.displayName).join(" vs ")}
          </span>
        </div>
        <h3 className="text-title">
          <Link href={`/news/${article.slug}`} className="text-ink hover:text-signal">
            {article.title}
          </Link>
        </h3>
        <span className="text-meta-sm text-quiet">
          {article.platformLabel} · {article.whenLabel} · {article.readMinutes} min read ·{" "}
          <Link href={correctionsHrefFor(article.correctionsUrl)} className="font-medium text-ink underline">
            Corrections
          </Link>
        </span>
      </div>
    </article>
  );
}

function SoloThumb({ article }: { article: ArticleView }) {
  const person = article.people[0];
  const tint = tintClasses(person?.tint ?? "stone");
  const isVideo = article.pill.statusPill === "NEW_VIDEO";
  return (
    <div
      aria-hidden
      className={`relative h-28 w-44 overflow-hidden rounded-video-tight ${isVideo ? "bg-video" : tint.bg}`}
    >
      <span
        className={`absolute -bottom-8 left-2 text-monogram-row ${isVideo ? "text-video-mark" : tint.mark}`}
      >
        {person?.monogram ?? "?"}
      </span>
      {person?.channelLabel.includes("Alt") ? (
        <span className="absolute top-2.5 right-2.5 rounded-badge bg-surface px-1.5 py-0.5 text-micro text-tint-sand-ink">
          ALT
        </span>
      ) : null}
      {isVideo ? (
        <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-surface">
          <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
            <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
          </svg>
        </span>
      ) : null}
    </div>
  );
}

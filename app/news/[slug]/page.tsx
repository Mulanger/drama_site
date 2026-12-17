import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { Highlighted } from "@/components/story-card";
import { getRepository } from "@/lib/data";
import { cacheTags } from "@/lib/data/cache-policy";
import { articleSlugParams, emptyStaticParam } from "@/lib/data/static-params";
import { isSupabaseSource } from "@/lib/data/source-mode";
import { formatRelative } from "@/lib/format";
import { correctionsHrefFor } from "@/lib/view/desk";

export const metadata: Metadata = { title: "News" };

export async function generateStaticParams() {
  return articleSlugParams();
}

async function loadArticle(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.articles);
  const repository = getRepository();
  const article = await repository.getArticleBySlug(slug);
  if (!article) return null;
  const pills = await repository.getDramaPills();
  return { article, pill: pills.find((item) => item.id === article.pillId) ?? null };
}

async function NewsBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loaded = await loadArticle(slug);
  if (!loaded) notFound();
  const { article, pill } = loaded;

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-page-mobile py-10 md:px-page">
      <p className="text-label text-signal">Coverage</p>
      <h1 className="text-headline">
        <Highlighted text={article.title} word={article.highlight} />
      </h1>
      <p className="text-meta text-quiet">
        {article.byline} · {article.publishedAt ? formatRelative(article.publishedAt) : "Unpublished"} · {article.readMinutes} min read ·{" "}
        <Link href={correctionsHrefFor(article.correctionsUrl)} className="font-medium text-ink underline">
          Corrections
        </Link>
      </p>
      <p className="text-body text-copy">{article.dek}</p>
      <p className="text-body text-copy">{article.mdxContent}</p>
      {pill ? (
        <Link href={`/drama/${pill.slug}`} className="text-nav text-ink underline">
          Open the drama hub
        </Link>
      ) : null}
    </article>
  );
}

async function LiveNews({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  return NewsBody({ params });
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === emptyStaticParam) notFound();
  if (!isSupabaseSource()) return <NewsBody params={params} />;
  return (
    <Suspense fallback={null}>
      <LiveNews params={params} />
    </Suspense>
  );
}

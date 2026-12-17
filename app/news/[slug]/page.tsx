import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { getRepository } from "@/lib/data";
import { cacheTags } from "@/lib/data/cache-policy";
import { formatRelative } from "@/lib/format";
import { correctionsHrefFor } from "@/lib/view/desk";
import { Highlighted } from "@/components/story-card";

export const metadata: Metadata = { title: "News" };

export async function generateStaticParams() {
  const articles = await getRepository().getArticles();
  return articles.map((article) => ({ slug: article.slug }));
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

export default async function NewsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadArticle(slug);
  if (!loaded) notFound();
  const { article, pill } = loaded;

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-page-mobile py-10 md:px-page">
      <p className="text-label text-signal">Test article</p>
      <h1 className="text-headline">
        <Highlighted text={article.title} word={article.highlight} />
      </h1>
      <p className="text-meta text-quiet">
        {article.byline} · {article.publishedAt ? formatRelative(article.publishedAt) : "Unpublished test"} · {article.readMinutes} min read ·{" "}
        <Link href={correctionsHrefFor(article.correctionsUrl)} className="font-medium text-ink underline">
          Corrections
        </Link>
      </p>
      <p className="text-body text-copy">{article.dek}</p>
      <p className="text-body text-copy">{article.mdxContent}</p>
      {pill ? (
        <Link href={`/drama/${pill.slug}`} className="text-nav text-ink underline">
          Open the test hub
        </Link>
      ) : null}
    </article>
  );
}

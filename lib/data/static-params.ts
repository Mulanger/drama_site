import { getRepository } from "@/lib/data";
import { isSupabaseSource, supabaseCredentials } from "@/lib/data/source-mode";

/**
 * Cache Components reject an empty `generateStaticParams` list.
 * An empty live table, or a build that does not have the anon key yet,
 * uses this value and the page responds with not-found.
 */
export const emptyStaticParam = "__placeholder__";

async function canReadLiveParams(): Promise<boolean> {
  if (!isSupabaseSource()) return true;
  return supabaseCredentials() !== null;
}

export async function dramaSlugParams(): Promise<{ slug: string }[]> {
  if (!(await canReadLiveParams())) return [{ slug: emptyStaticParam }];
  const pills = await getRepository().getDramaPills();
  if (pills.length === 0) return [{ slug: emptyStaticParam }];
  return pills.map((pill) => ({ slug: pill.slug }));
}

export async function articleSlugParams(): Promise<{ slug: string }[]> {
  if (!(await canReadLiveParams())) return [{ slug: emptyStaticParam }];
  const articles = await getRepository().getArticles();
  if (articles.length === 0) return [{ slug: emptyStaticParam }];
  return articles.map((article) => ({ slug: article.slug }));
}

export async function clipIdParams(): Promise<{ id: string }[]> {
  if (!(await canReadLiveParams())) return [{ id: emptyStaticParam }];
  const clips = await getRepository().getClips();
  if (clips.length === 0) return [{ id: emptyStaticParam }];
  return clips.map((clip) => ({ id: clip.id }));
}

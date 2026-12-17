/**
 * Cache tags and windows for the Cache Components model.
 * Pages wrap repository reads in `"use cache"` and call `cacheTag` with
 * these values. `POST /api/revalidate` calls `revalidateTag` for them.
 */

export const cacheTags = {
  pills: "drama-pills",
  pill: (slug: string) => `drama-pill:${slug}`,
  articles: "articles",
  clips: "clips",
  entities: "entities",
} as const;

/** Seconds until a cached read is treated as stale. */
export const revalidateSeconds = {
  pills: 60,
  article: 300,
  clips: 60,
} as const;

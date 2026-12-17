import type {
  Article,
  Clip,
  DramaPill,
  Entity,
  TimelineEvent,
} from "@/lib/data/types";

/**
 * Read-only access to the drama graph.
 * Pages depend on this interface, not on a particular database.
 */
export interface DramaRepository {
  getDramaPills(): Promise<DramaPill[]>;
  getPillBySlug(slug: string): Promise<DramaPill | null>;
  getTimeline(pillId: string): Promise<TimelineEvent[]>;
  /** Clips referenced by a pill's timeline, or every clip when pillId is omitted. */
  getClips(pillId?: string): Promise<Clip[]>;
  /** Approved articles only. Optionally limited to one pill. */
  getArticles(pillId?: string): Promise<Article[]>;
  /** Approved articles only. Anything else is returned as null. */
  getArticleBySlug(slug: string): Promise<Article | null>;
  getEntities(): Promise<Entity[]>;
  getPillEntities(pillId: string): Promise<Entity[]>;
}

import {
  articles,
  clips,
  dramaPillEntities,
  dramaPills,
  entities,
  polls,
  timelineEvents,
} from "@/lib/data/fixtures";
import type { DramaRepository } from "@/lib/data/repository";
import type { Article, Clip } from "@/lib/data/types";

const records = [
  ...entities,
  ...dramaPills,
  ...dramaPillEntities,
  ...clips,
  ...articles,
  ...timelineEvents,
  ...polls,
];

for (const record of records) {
  if (record.isTestData !== true) {
    throw new Error("Fixture records must set isTestData to true.");
  }
}

function approvedArticles(pillId?: string): Article[] {
  return articles
    .filter((article) => article.factCheckStatus === "approved")
    .filter((article) => (pillId ? article.pillId === pillId : true))
    .slice()
    .sort((a, b) => {
      const left = a.publishedAt ?? "";
      const right = b.publishedAt ?? "";
      return right.localeCompare(left);
    });
}

function clipsForPill(pillId: string): Clip[] {
  const ids = timelineEvents
    .filter((event) => event.pillId === pillId && event.clipId)
    .slice()
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
    .map((event) => event.clipId);
  return ids.flatMap((id) => clips.filter((clip) => clip.id === id));
}

export const fixturesRepository: DramaRepository = {
  async getDramaPills() {
    return dramaPills.slice().sort((a, b) => {
      if (b.heatScore !== a.heatScore) {
        return b.heatScore - a.heatScore;
      }
      return b.lastActivityAt.localeCompare(a.lastActivityAt);
    });
  },
  async getPillBySlug(slug) {
    return dramaPills.find((pill) => pill.slug === slug) ?? null;
  },
  async getTimeline(pillId) {
    return timelineEvents
      .filter((event) => event.pillId === pillId)
      .slice()
      .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));
  },
  async getClips(pillId) {
    if (!pillId) {
      return clips.slice();
    }
    return clipsForPill(pillId);
  },
  async getArticles(pillId) {
    return approvedArticles(pillId);
  },
  async getArticleBySlug(slug) {
    return (
      approvedArticles().find((article) => article.slug === slug) ?? null
    );
  },
  async getEntities() {
    return entities.slice();
  },
  async getPillEntities(pillId) {
    const ids = new Set(
      dramaPillEntities
        .filter((link) => link.pillId === pillId)
        .map((link) => link.entityId),
    );
    return entities.filter((entity) => ids.has(entity.id));
  },
};

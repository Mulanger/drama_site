import type { DramaRepository } from "@/lib/data/repository";

/** A successful read of an unconfigured or empty graph. Never the fixture desk. */
export const emptyRepository: DramaRepository = {
  async getDramaPills() {
    return [];
  },
  async getPillBySlug() {
    return null;
  },
  async getTimeline() {
    return [];
  },
  async getClips() {
    return [];
  },
  async getArticles() {
    return [];
  },
  async getArticleBySlug() {
    return null;
  },
  async getEntities() {
    return [];
  },
  async getPillEntities() {
    return [];
  },
};

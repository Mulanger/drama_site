import type { DramaRepository } from "@/lib/data/repository";

const notImplemented =
  "Supabase reads are not implemented yet. The fixtures source is the one in use.";

function requireReadOnlyEnv(): void {
  const url = process.env.SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !anonKey) {
    throw new Error(
      "DATA_SOURCE=supabase requires SUPABASE_URL and SUPABASE_ANON_KEY. Use a read-only key.",
    );
  }
}

/**
 * Placeholder for the read-only Supabase repository.
 * Construction checks that the env vars exist. Every read throws until
 * the queries are written. The key is never included in the error.
 */
export function createSupabaseRepository(): DramaRepository {
  requireReadOnlyEnv();

  const fail = async (): Promise<never> => {
    throw new Error(notImplemented);
  };

  return {
    getDramaPills: fail,
    getPillBySlug: fail,
    getTimeline: fail,
    getClips: fail,
    getArticles: fail,
    getArticleBySlug: fail,
    getEntities: fail,
    getPillEntities: fail,
  };
}

import { fixturesRepository } from "@/lib/data/fixtures-source";
import type { DramaRepository } from "@/lib/data/repository";
import { createSupabaseRepository } from "@/lib/data/supabase-source";

export function getRepository(): DramaRepository {
  const source = process.env.DATA_SOURCE?.trim() || "fixtures";

  if (source === "fixtures") {
    return fixturesRepository;
  }

  if (source === "supabase") {
    return createSupabaseRepository();
  }

  throw new Error(
    `Unknown DATA_SOURCE "${source}". Expected "fixtures" or "supabase".`,
  );
}

export type { DramaRepository } from "@/lib/data/repository";
export type {
  Article,
  Clip,
  DramaPill,
  DramaPillEntity,
  DramaStatus,
  Entity,
  FactCheckStatus,
  Platform,
  TimelineEvent,
  TimelineEventType,
  Transcript,
} from "@/lib/data/types";

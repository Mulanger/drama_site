import { emptyRepository } from "@/lib/data/empty-source";
import { fixturesRepository } from "@/lib/data/fixtures-source";
import type { DramaRepository } from "@/lib/data/repository";
import { dataSource, supabaseCredentials } from "@/lib/data/source-mode";
import { createSupabaseRepository } from "@/lib/data/supabase-source";

let missingSupabaseWarned = false;

export function getRepository(): DramaRepository {
  const source = dataSource();

  if (source === "fixtures") {
    return fixturesRepository;
  }

  if (source === "supabase") {
    if (!supabaseCredentials()) {
      if (!missingSupabaseWarned) {
        missingSupabaseWarned = true;
        console.error(
          "DATA_SOURCE=supabase but SUPABASE_URL or SUPABASE_ANON_KEY is unset. The desk is empty until both are set. Use the anon or publishable key, never the service-role key.",
        );
      }
      return emptyRepository;
    }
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

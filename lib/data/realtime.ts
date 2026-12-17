import { isServiceRoleKey } from "@/lib/data/anon-key";

/**
 * The homepage listener runs only for a live read and a public anon key.
 * Fixture mode and a missing public pair stay quiet. The key is read in the
 * browser from the build, so it has to be the anon key.
 */
export function isHomepageRealtimeEnabled(): boolean {
  if ((process.env.DATA_SOURCE?.trim() || "fixtures") !== "supabase") return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !anonKey || isServiceRoleKey(anonKey)) return false;
  return true;
}

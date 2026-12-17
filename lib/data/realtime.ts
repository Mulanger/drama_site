import { isServiceRoleKey } from "@/lib/data/anon-key";
import { isSupabaseSource, supabaseCredentials } from "@/lib/data/source-mode";

/**
 * The homepage listener runs only for a live read and a public anon key.
 * Fixture mode and a missing key stay quiet. The server passes the key into
 * the browser at request time. It has to be the anon or publishable key.
 */
export function isHomepageRealtimeEnabled(): boolean {
  if (!isSupabaseSource()) return false;
  const config = supabaseCredentials();
  if (!config || isServiceRoleKey(config.anonKey)) return false;
  return true;
}

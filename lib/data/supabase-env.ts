import { isServiceRoleKey } from "@/lib/data/anon-key";
import { supabaseCredentials } from "@/lib/data/source-mode";

export type SupabaseReadConfig = {
  url: string;
  anonKey: string;
};

/**
 * Server reads accept either the unprefixed names or the public pair.
 * The unprefixed names win. Both must be the anon or publishable key.
 */
export function readSupabaseConfig(): SupabaseReadConfig {
  const config = supabaseCredentials();
  if (!config) {
    throw new Error(
      "DATA_SOURCE=supabase requires SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY). Use a read-only anon key.",
    );
  }
  if (isServiceRoleKey(config.anonKey)) {
    throw new Error(
      "SUPABASE_ANON_KEY must be the anon key. Refusing to start with a service-role key.",
    );
  }
  return config;
}

export function configuredSecrets(): string[] {
  return [process.env.SUPABASE_ANON_KEY, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY]
    .map((value) => value?.trim() ?? "")
    .filter((value) => value.length >= 8);
}

import { isServiceRoleKey } from "@/lib/data/anon-key";

export type SupabaseReadConfig = {
  url: string;
  anonKey: string;
};

function firstValue(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim() ?? "";
    if (value) return value;
  }
  return "";
}

/**
 * Server reads accept either the unprefixed names or the public pair.
 * The public pair is what the homepage listener uses. Both must be the anon key.
 */
export function readSupabaseConfig(): SupabaseReadConfig {
  const url = firstValue("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = firstValue("SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!url || !anonKey) {
    throw new Error(
      "DATA_SOURCE=supabase requires SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY). Use a read-only anon key.",
    );
  }
  if (isServiceRoleKey(anonKey)) {
    throw new Error(
      "SUPABASE_ANON_KEY must be the anon key. Refusing to start with a service-role key.",
    );
  }
  return { url, anonKey };
}

export function configuredSecrets(): string[] {
  return ["SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]
    .map((name) => process.env[name]?.trim() ?? "")
    .filter((value) => value.length >= 8);
}

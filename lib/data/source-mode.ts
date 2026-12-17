/**
 * Public data-source switches. Secret values stay in the host environment.
 * Direct `process.env.NAME` reads stay visible to the Next.js cache key.
 *
 * The publisher drops env files, so a production build with DATA_SOURCE unset
 * reads the live project. CI and local dev set fixtures explicitly, or they
 * are not production.
 */

/** Public project URL. The anon key is SUPABASE_ANON_KEY and is not stored here. */
export const hostedSupabaseUrl = "https://lcfkyymjrzsglkgxbkva.supabase.co";

export function dataSource(): string {
  const explicit = process.env.DATA_SOURCE?.trim();
  if (explicit) return explicit;
  if (process.env.NODE_ENV === "production") return "supabase";
  return "fixtures";
}

export function isSupabaseSource(): boolean {
  return dataSource() === "supabase";
}

export function supabaseProjectUrl(): string {
  const configured =
    process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  if (configured) return configured;
  if (dataSource() === "supabase") return hostedSupabaseUrl;
  return "";
}

export function supabaseCredentials(): { url: string; anonKey: string } | null {
  const url = supabaseProjectUrl();
  const anonKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

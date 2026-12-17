/**
 * Public data-source switches. Secret values stay in the host environment.
 * Direct `process.env.NAME` reads stay visible to the Next.js cache key.
 */

export function dataSource(): string {
  return process.env.DATA_SOURCE?.trim() || "fixtures";
}

export function isSupabaseSource(): boolean {
  return dataSource() === "supabase";
}

export function supabaseCredentials(): { url: string; anonKey: string } | null {
  const url =
    process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const anonKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

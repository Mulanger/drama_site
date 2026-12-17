/**
 * Public data-source switches. The publishable client key is public.
 * REVALIDATE_SECRET stays on the host. Direct `process.env.NAME` reads stay
 * visible to the Next.js cache key.
 *
 * The publisher drops env files, so a production build with DATA_SOURCE unset
 * reads the live project. CI and local dev set fixtures explicitly, or they
 * are not production.
 */

/**
 * Public Supabase client config for project lcfkyymjrzsglkgxbkva.
 * The publishable key is meant for browsers. Row Level Security on the
 * public tables is read-only. A service-role JWT is still refused.
 * SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY overrides the default.
 */
export const hostedSupabaseUrl = "https://lcfkyymjrzsglkgxbkva.supabase.co";
export const hostedPublishableKey = "sb_publishable_XuCnSUiKrLtKtJZ6s7BJyA_T2TdoYLx";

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

function configuredAnonKey(): string {
  return (
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    ""
  );
}

export function supabaseCredentials(): { url: string; anonKey: string } | null {
  const url = supabaseProjectUrl();
  const overridden = configuredAnonKey();
  const anonKey = overridden || (url === hostedSupabaseUrl ? hostedPublishableKey : "");
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

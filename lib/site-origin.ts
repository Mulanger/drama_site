/** Origin from SITE_URL or NEXT_PUBLIC_SITE_URL. Unset until the public hostname is known. */
export function configuredSiteOrigin(): string | null {
  const raw = process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

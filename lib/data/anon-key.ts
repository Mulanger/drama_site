/**
 * The website may hold the anon key. It must never hold the service-role key.
 * Publishable keys (sb_publishable_...) are not JWTs and are allowed.
 * A legacy anon JWT has role "anon". A service-role JWT has role "service_role".
 */
export function jwtRole(token: string): string | null {
  const segment = token.split(".")[1];
  if (!segment) return null;
  try {
    const padded = segment
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(segment.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { role?: unknown };
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export function isServiceRoleKey(token: string): boolean {
  return jwtRole(token) === "service_role";
}

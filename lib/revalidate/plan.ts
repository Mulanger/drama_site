import { createHash, timingSafeEqual } from "node:crypto";
import { cacheTags } from "@/lib/data/cache-policy";

const tableNames = {
  drama_pill: "drama_pill",
  drama_pills: "drama_pill",
  timeline_event: "timeline_event",
  timeline_events: "timeline_event",
  clip: "clip",
  clips: "clip",
  article: "article",
  articles: "article",
} as const;

type TableName = (typeof tableNames)[keyof typeof tableNames];

export type RevalidatePlan = {
  paths: string[];
  tags: string[];
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const idPattern = /^[A-Za-z0-9_-]+$/;
const tagPattern = /^[a-z0-9:_-]{1,256}$/;
const maxItems = 32;

export function secretsMatch(provided: string, expected: string): boolean {
  const left = createHash("sha256").update(provided).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

/** Bearer token or x-revalidate-secret. Differing values are rejected. */
export function readProvidedSecret(request: Request): string | null {
  const header = request.headers.get("x-revalidate-secret")?.trim() ?? "";
  const authorization = request.headers.get("authorization")?.trim() ?? "";
  const bearer = /^bearer\s+/i.test(authorization)
    ? authorization.replace(/^bearer\s+/i, "").trim()
    : "";
  if (header && bearer && header !== bearer) return null;
  return header || bearer || null;
}

function isPath(value: string): boolean {
  if (value === "/") return true;
  return (
    value.length > 1 &&
    value.length <= 1024 &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("..") &&
    !value.includes("\\") &&
    !value.includes("?") &&
    !value.includes("#") &&
    /^\/[A-Za-z0-9._~/-]*$/.test(value)
  );
}

function optionalToken(
  record: Record<string, unknown>,
  key: string,
  pattern: RegExp,
  label: string,
): { ok: true; value?: string } | { ok: false; error: string } {
  if (!(key in record) || record[key] == null) return { ok: true };
  const value = record[key];
  if (typeof value !== "string" || !pattern.test(value)) {
    return { ok: false, error: `Invalid ${label}.` };
  }
  return { ok: true, value };
}

function optionalList(
  record: Record<string, unknown>,
  key: string,
  accept: (value: string) => boolean,
  label: string,
): { ok: true; values: string[] } | { ok: false; error: string } {
  if (!(key in record) || record[key] == null) return { ok: true, values: [] };
  const value = record[key];
  if (!Array.isArray(value) || value.length > maxItems) {
    return { ok: false, error: `Invalid ${label}.` };
  }
  const values: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !accept(item)) {
      return { ok: false, error: `Invalid ${label}.` };
    }
    values.push(item);
  }
  return { ok: true, values };
}

function addTableTargets(
  table: TableName,
  slug: string | undefined,
  pillSlug: string | undefined,
  id: string | undefined,
  paths: Set<string>,
  tags: Set<string>,
): void {
  if (table === "drama_pill") {
    tags.add(cacheTags.pills);
    paths.add("/");
    paths.add("/archive");
    if (slug) {
      tags.add(cacheTags.pill(slug));
      paths.add(`/drama/${slug}`);
    }
    return;
  }
  if (table === "timeline_event") {
    tags.add(cacheTags.pills);
    tags.add(cacheTags.clips);
    tags.add(cacheTags.articles);
    paths.add("/");
    paths.add("/videos");
    paths.add("/archive");
    if (slug) {
      tags.add(cacheTags.pill(slug));
      paths.add(`/drama/${slug}`);
    }
    return;
  }
  if (table === "clip") {
    tags.add(cacheTags.clips);
    tags.add(cacheTags.pills);
    paths.add("/");
    paths.add("/videos");
    if (id) paths.add(`/videos/${id}`);
    if (slug) {
      tags.add(cacheTags.pill(slug));
      paths.add(`/drama/${slug}`);
    }
    return;
  }
  tags.add(cacheTags.articles);
  tags.add(cacheTags.pills);
  paths.add("/");
  if (slug) paths.add(`/news/${slug}`);
  if (pillSlug) {
    tags.add(cacheTags.pill(pillSlug));
    paths.add(`/drama/${pillSlug}`);
  }
}

export function parseRevalidateBody(
  body: unknown,
): { ok: true; plan: RevalidatePlan } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Expected a JSON object." };
  }
  const record = body as Record<string, unknown>;
  let table: TableName | undefined;
  if ("table" in record && record.table != null) {
    if (typeof record.table !== "string" || !(record.table in tableNames)) {
      return { ok: false, error: "Invalid table." };
    }
    table = tableNames[record.table as keyof typeof tableNames];
  }

  const slug = optionalToken(record, "slug", slugPattern, "slug");
  if (!slug.ok) return slug;
  const pillSlug = optionalToken(record, "pillSlug", slugPattern, "pillSlug");
  if (!pillSlug.ok) return pillSlug;
  const id = optionalToken(record, "id", idPattern, "id");
  if (!id.ok) return id;
  const paths = optionalList(record, "paths", isPath, "paths");
  if (!paths.ok) return paths;
  const tags = optionalList(record, "tags", (value) => tagPattern.test(value), "tags");
  if (!tags.ok) return tags;

  const pathSet = new Set<string>(paths.values);
  const tagSet = new Set<string>(tags.values);
  if (table) {
    addTableTargets(table, slug.value, pillSlug.value, id.value, pathSet, tagSet);
  }
  if (pathSet.size === 0 && tagSet.size === 0) {
    return { ok: false, error: "Nothing to revalidate." };
  }
  return {
    ok: true,
    plan: { paths: [...pathSet], tags: [...tagSet] },
  };
}

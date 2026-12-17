import { createClient } from "@supabase/supabase-js";
import {
  compareArticles,
  comparePills,
  mapArticle,
  mapClip,
  mapEntity,
  mapPill,
  mapPillLink,
  mapTimeline,
} from "@/lib/data/map-rows";
import type { DramaQueryClient, DramaFilter, DramaResult } from "@/lib/data/query";
import type { DramaRepository } from "@/lib/data/repository";
import { configuredSecrets, readSupabaseConfig } from "@/lib/data/supabase-env";
import type { Article, Clip, Entity } from "@/lib/data/types";

const entityColumns =
  "id, display_name, aliases, twitch_handles, kick_handles, yt_channel_ids, x_handles, cutout_png_url, monogram, tint, channel_label, is_test_data";
const pillColumns =
  "id, slug, title, status_pill, summary_md, heat_score, last_activity_at, dek, heat_label, started_at, is_test_data";
const pillDetailColumns = `${pillColumns}, embedding`;
const timelineColumns =
  "id, pill_id, event_type, occurred_at, headline, summary, clip_id, article_id, is_test_data";
const clipColumns =
  "id, source_platform, source_vod_id, vod_offset_sec, cdn_mp4_url_16x9, cdn_mp4_url_9x16, transcript_json, thumbnail_url, duration_sec, caption_text, caption_keyword, original_private, pill_id, entity_id, title, is_live, is_test_data";
const articleColumns =
  "id, pill_id, slug, title, mdx_content, hero_image_url, fact_check_status, published_at, dek, byline, read_minutes, highlight, corrections_url, corrections_note, is_test_data";

function redact(message: string, secrets: string[]): string {
  return secrets.reduce(
    (safe, secret) => safe.split(secret).join("[redacted]"),
    message,
  );
}

function assertOk(table: string, result: DramaResult, secrets: string[]): unknown {
  if (result.error) {
    throw new Error(
      `Supabase read failed for ${table}: ${redact(result.error.message, secrets)}`,
    );
  }
  return result.data;
}

function createReadOnlyClient(): DramaQueryClient {
  const { url, anonKey } = readSupabaseConfig();
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }) as unknown as DramaQueryClient;
}

/**
 * Read-only repository. Pass a client in tests. Without one, the anon key is required.
 * Article reads filter fact_check_status = approved, and mapArticle drops anything else.
 */
export function createSupabaseRepository(client?: DramaQueryClient): DramaRepository {
  const resolved = client ?? createReadOnlyClient();
  const secrets = configuredSecrets();

  async function list(
    table: string,
    columns: string,
    refine: (query: DramaFilter) => DramaFilter,
  ): Promise<unknown[]> {
    const result = await refine(resolved.from(table).select(columns));
    const data = assertOk(table, result, secrets);
    if (data == null) return [];
    if (!Array.isArray(data)) {
      throw new Error(`Supabase read failed for ${table}: expected a list`);
    }
    return data;
  }

  async function one(
    table: string,
    columns: string,
    refine: (query: DramaFilter) => DramaFilter,
  ): Promise<unknown | null> {
    const result = await refine(resolved.from(table).select(columns)).maybeSingle();
    const data = assertOk(table, result, secrets);
    return data ?? null;
  }

  async function articles(pillId?: string): Promise<Article[]> {
    const rows = await list("articles", articleColumns, (query) => {
      const approved = query.eq("fact_check_status", "approved");
      const scoped = pillId ? approved.eq("pill_id", pillId) : approved;
      return scoped.order("published_at", { ascending: false, nullsFirst: false });
    });
    return rows
      .map((row) => mapArticle(row))
      .filter((article): article is Article => article !== null)
      .sort(compareArticles);
  }

  async function timeline(pillId: string) {
    const rows = await list("timeline_events", timelineColumns, (query) =>
      query.eq("pill_id", pillId).order("occurred_at", { ascending: true }),
    );
    return rows
      .map((row) => mapTimeline(row))
      .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt));
  }

  async function entitiesByIds(ids: string[]): Promise<Entity[]> {
    if (ids.length === 0) return [];
    const rows = await list("entities", entityColumns, (query) => query.in("id", ids));
    const byId = new Map(rows.map((row) => {
      const entity = mapEntity(row);
      return [entity.id, entity] as const;
    }));
    return ids.flatMap((id) => {
      const entity = byId.get(id);
      return entity ? [entity] : [];
    });
  }

  return {
    async getDramaPills() {
      const rows = await list("drama_pills", pillColumns, (query) =>
        query
          .order("heat_score", { ascending: false })
          .order("last_activity_at", { ascending: false }),
      );
      return rows.map((row) => mapPill(row)).sort(comparePills);
    },
    async getPillBySlug(slug) {
      const row = await one("drama_pills", pillDetailColumns, (query) => query.eq("slug", slug));
      return row ? mapPill(row) : null;
    },
    getTimeline: timeline,
    async getClips(pillId) {
      if (!pillId) {
        const rows = await list("clips", clipColumns, (query) =>
          query.order("id", { ascending: true }),
        );
        return rows.map((row) => mapClip(row));
      }
      const events = await timeline(pillId);
      const ids = [
        ...new Set(events.flatMap((event) => (event.clipId ? [event.clipId] : []))),
      ];
      if (ids.length === 0) return [];
      const rows = await list("clips", clipColumns, (query) => query.in("id", ids));
      const byId = new Map<string, Clip>(
        rows.map((row) => {
          const clip = mapClip(row);
          return [clip.id, clip];
        }),
      );
      return ids.flatMap((id) => {
        const clip = byId.get(id);
        return clip ? [clip] : [];
      });
    },
    getArticles: articles,
    async getArticleBySlug(slug) {
      const row = await one("articles", articleColumns, (query) =>
        query.eq("fact_check_status", "approved").eq("slug", slug),
      );
      return row ? mapArticle(row) : null;
    },
    async getEntities() {
      const rows = await list("entities", entityColumns, (query) =>
        query.order("display_name", { ascending: true }),
      );
      return rows.map((row) => mapEntity(row));
    },
    async getPillEntities(pillId) {
      const rows = await list("drama_pill_entities", "entity_id, position", (query) =>
        query
          .eq("pill_id", pillId)
          .order("position", { ascending: true })
          .order("entity_id", { ascending: true }),
      );
      const links = rows
        .map((row) => mapPillLink(row))
        .sort((left, right) => left.position - right.position || left.entityId.localeCompare(right.entityId));
      return entitiesByIds(links.map((link) => link.entityId));
    },
  };
}

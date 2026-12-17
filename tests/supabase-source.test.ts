import { afterEach, describe, expect, it, vi } from "vitest";
import { dramaStatuses } from "@/lib/data/types";
import { mapPill } from "@/lib/data/map-rows";
import type { DramaFilter, DramaQueryClient, DramaResult } from "@/lib/data/query";
import { createSupabaseRepository } from "@/lib/data/supabase-source";
import { readSupabaseConfig } from "@/lib/data/supabase-env";

type Call = {
  table: string;
  filters: { op: string; column: string; value: unknown }[];
  orders: { column: string; ascending: boolean }[];
  maybeSingle: boolean;
};

function fakeClient(handler: (call: Call) => DramaResult) {
  const calls: Call[] = [];
  const client: DramaQueryClient = {
    from(table) {
      const call: Call = { table, filters: [], orders: [], maybeSingle: false };
      calls.push(call);
      const builder = {
        eq(column: string, value: string) {
          call.filters.push({ op: "eq", column, value });
          return builder;
        },
        in(column: string, value: readonly string[]) {
          call.filters.push({ op: "in", column, value: [...value] });
          return builder;
        },
        order(column: string, options?: { ascending?: boolean }) {
          call.orders.push({ column, ascending: options?.ascending !== false });
          return builder;
        },
        maybeSingle() {
          call.maybeSingle = true;
          return Promise.resolve(handler(call));
        },
        then(
          onFulfilled: (value: DramaResult) => unknown,
          onRejected?: (reason: unknown) => unknown,
        ) {
          return Promise.resolve(handler(call)).then(onFulfilled, onRejected);
        },
      };
      return { select: () => builder as unknown as DramaFilter };
    },
  };
  return { client, calls };
}

function token(role: string): string {
  const payload = Buffer.from(JSON.stringify({ role })).toString("base64url");
  return `eyJhbGciOiJub25lIn0.${payload}.sig`;
}

const pill = {
  id: "pill_test_seed",
  slug: "test-creator-a-vs-test-creator-b-seed",
  title: "Test feud: seed pill",
  status_pill: "NEW_VIDEO",
  summary_md: "Test summary.",
  heat_score: 70,
  last_activity_at: "2026-12-17T17:00:00Z",
  dek: "A test seed.",
  heat_label: "Video",
  started_at: "2026-12-17T16:00:00Z",
  is_test_data: true,
};

const approved = {
  id: "article_test_seed_approved",
  pill_id: "pill_test_seed",
  slug: "test-article-seed-approved",
  title: "Test article: approved seed",
  mdx_content: "Test article body.",
  hero_image_url: null,
  fact_check_status: "approved",
  published_at: "2026-12-17T17:00:00Z",
  dek: "Approved test copy.",
  byline: "Receipts Desk",
  read_minutes: 3,
  highlight: null,
  corrections_url: "/corrections",
  corrections_note: "Test note",
  is_test_data: true,
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("supabase env", () => {
  it("rejects a missing anon key without echoing a partial secret", () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_ANON_KEY", "super-secret-anon-value");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    let message = "";
    try {
      readSupabaseConfig();
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }
    expect(message).toMatch(/SUPABASE_URL/);
    expect(message).not.toContain("super-secret-anon-value");
  });

  it("accepts the public pair and refuses a service-role jwt", () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-anon-key");
    expect(readSupabaseConfig()).toEqual({
      url: "https://example.test",
      anonKey: "public-anon-key",
    });

    const serviceKey = token("service_role");
    vi.stubEnv("SUPABASE_URL", "https://example.test");
    vi.stubEnv("SUPABASE_ANON_KEY", serviceKey);
    let message = "";
    try {
      createSupabaseRepository();
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }
    expect(message).toMatch(/service-role/);
    expect(message).not.toContain(serviceKey);
  });
});

describe("supabase repository", () => {
  it("maps pill rows, including NEW_VIDEO and a vector string", () => {
    for (const status of dramaStatuses) {
      expect(mapPill({ ...pill, status_pill: status }).statusPill).toBe(status);
    }
    expect(mapPill({ ...pill, embedding: "[0.25,0.5]" }).embedding).toEqual([0.25, 0.5]);
    expect(() => mapPill({ ...pill, status_pill: "LIVE" })).toThrow(/unknown status_pill/);
  });

  it("sorts pills and returns an empty list", async () => {
    const { client, calls } = fakeClient(() => ({
      data: [
        { ...pill, id: "pill_low", heat_score: 10, last_activity_at: "2026-12-17T12:00:00Z" },
        { ...pill, id: "pill_high", heat_score: 90, last_activity_at: "2026-12-17T11:00:00Z" },
      ],
      error: null,
    }));
    const pills = await createSupabaseRepository(client).getDramaPills();
    expect(pills.map((item) => item.id)).toEqual(["pill_high", "pill_low"]);
    expect(pills[0]?.embedding).toBeNull();
    expect(calls[0]?.orders.map((order) => order.column)).toEqual([
      "heat_score",
      "last_activity_at",
    ]);

    const empty = fakeClient(() => ({ data: [], error: null }));
    expect(await createSupabaseRepository(empty.client).getDramaPills()).toEqual([]);
  });

  it("returns null for a missing pill and a missing approved article", async () => {
    const { client } = fakeClient((call) => {
      expect(call.maybeSingle).toBe(true);
      return { data: null, error: null };
    });
    const repository = createSupabaseRepository(client);
    expect(await repository.getPillBySlug("missing")).toBeNull();
    expect(await repository.getArticleBySlug("missing")).toBeNull();
  });

  it("filters articles to approved and still drops a leaked draft", async () => {
    const { client, calls } = fakeClient(() => ({
      data: [approved, { ...approved, id: "article_pending", slug: "test-article-seed-pending", fact_check_status: "pending" }],
      error: null,
    }));
    const articles = await createSupabaseRepository(client).getArticles("pill_test_seed");
    expect(articles.map((article) => article.slug)).toEqual(["test-article-seed-approved"]);
    expect(articles[0]?.correctionsUrl).toBe("/corrections");
    expect(articles[0]?.correctionsNote).toBe("Test note");
    expect(calls[0]?.filters).toEqual([
      { op: "eq", column: "fact_check_status", value: "approved" },
      { op: "eq", column: "pill_id", value: "pill_test_seed" },
    ]);
  });

  it("returns null when a slug lookup comes back unapproved", async () => {
    const { client, calls } = fakeClient(() => ({
      data: { ...approved, fact_check_status: "rejected" },
      error: null,
    }));
    const article = await createSupabaseRepository(client).getArticleBySlug(
      "test-article-seed-approved",
    );
    expect(article).toBeNull();
    expect(calls[0]?.filters[0]).toEqual({
      op: "eq",
      column: "fact_check_status",
      value: "approved",
    });
  });

  it("orders clips by the timeline and returns none when the timeline has no video", async () => {
    const { client } = fakeClient((call) => {
      if (call.table === "timeline_events") {
        return {
          data: [
            {
              id: "event_late",
              pill_id: "pill_test_seed",
              event_type: "CLIP",
              occurred_at: "2026-12-17T18:00:00Z",
              headline: "Later test",
              summary: "Later",
              clip_id: "clip_late",
              article_id: null,
              is_test_data: true,
            },
            {
              id: "event_early",
              pill_id: "pill_test_seed",
              event_type: "CLIP",
              occurred_at: "2026-12-17T12:00:00Z",
              headline: "Earlier test",
              summary: "Earlier",
              clip_id: "clip_early",
              article_id: null,
              is_test_data: true,
            },
          ],
          error: null,
        };
      }
      return {
        data: [clipRow("clip_late"), clipRow("clip_early", true)],
        error: null,
      };
    });
    const clips = await createSupabaseRepository(client).getClips("pill_test_seed");
    expect(clips.map((clip) => clip.id)).toEqual(["clip_early", "clip_late"]);
    expect(clips[0]?.sourceRemoved).toBe(true);
    expect(clips[0]?.durationSec).toBe(41);
    expect(clips[0]?.captionKeyword).toBe("whole");

    const quiet = fakeClient(() => ({ data: [], error: null }));
    expect(await createSupabaseRepository(quiet.client).getClips("pill_test_seed")).toEqual([]);
  });

  it("orders pill entities by position and redacts a failed read", async () => {
    const { client } = fakeClient((call) => {
      if (call.table === "drama_pill_entities") {
        return {
          data: [
            { entity_id: "ent_b", position: 1 },
            { entity_id: "ent_a", position: 0 },
          ],
          error: null,
        };
      }
      return {
        data: [entityRow("ent_b", "Test Creator B"), entityRow("ent_a", "Test Creator A")],
        error: null,
      };
    });
    const people = await createSupabaseRepository(client).getPillEntities("pill_test_seed");
    expect(people.map((person) => person.displayName)).toEqual([
      "Test Creator A",
      "Test Creator B",
    ]);
    expect(people[0]?.monogram).toBe("A");
    expect(people[0]?.tint).toBe("clay");

    const secret = "super-secret-anon-value";
    vi.stubEnv("SUPABASE_ANON_KEY", secret);
    const failing = fakeClient(() => ({
      data: null,
      error: { message: `connection failed for key ${secret}` },
    }));
    await expect(createSupabaseRepository(failing.client).getEntities()).rejects.toThrow(
      /\[redacted\]/,
    );
    await expect(createSupabaseRepository(failing.client).getEntities()).rejects.toThrow(
      /Supabase read failed for entities/,
    );
  });
});

function clipRow(id: string, originalPrivate = false) {
  return {
    id,
    source_platform: "twitch",
    source_vod_id: "test-vod",
    vod_offset_sec: 90,
    cdn_mp4_url_16x9: "https://example.test/a.mp4",
    cdn_mp4_url_9x16: "https://example.test/b.mp4",
    transcript_json: { text: "test", words: [{ text: "test", startSec: 0, endSec: 0.4 }] },
    thumbnail_url: null,
    duration_sec: 41,
    caption_text: "She took the whole timer, chat",
    caption_keyword: "whole",
    original_private: originalPrivate,
    pill_id: "pill_test_seed",
    entity_id: "ent_a",
    title: "Test seed video",
    is_live: false,
    is_test_data: true,
  };
}

function entityRow(id: string, displayName: string) {
  return {
    id,
    display_name: displayName,
    aliases: [],
    twitch_handles: [],
    kick_handles: [],
    yt_channel_ids: [],
    x_handles: [],
    cutout_png_url: null,
    monogram: id.endsWith("a") ? "A" : "B",
    tint: id.endsWith("a") ? "clay" : "periwinkle",
    channel_label: "Twitch · Just Chatting",
    is_test_data: true,
  };
}

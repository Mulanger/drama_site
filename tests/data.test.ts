import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cacheTags, revalidateSeconds } from "@/lib/data/cache-policy";
import {
  articles,
  clips,
  dramaPills,
  entities,
  timelineEvents,
} from "@/lib/data/fixtures";
import { getRepository } from "@/lib/data";
import { hostedPublishableKey, hostedSupabaseUrl, supabaseCredentials } from "@/lib/data/source-mode";
import { correctionsHrefFor, getHomeDesk } from "@/lib/view/desk";

const designNames = [
  "Tenzo",
  "Mira",
  "Raxx",
  "Juno",
  "BigDrew",
  "Sable",
  "Pell",
  "Kenji",
  "Lumi",
  "Okafor",
  "Asmongold",
  "Hasan",
  "xQc",
];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("fixtures repository", () => {
  it("marks every fixture as test data and avoids design-file names", () => {
    const source = readFileSync(
      path.join(process.cwd(), "lib/data/fixtures.ts"),
      "utf8",
    );
    for (const name of designNames) {
      expect(source).not.toContain(name);
    }

    for (const entity of entities) {
      expect(entity.isTestData).toBe(true);
      expect(entity.displayName.startsWith("Test Creator ")).toBe(true);
    }
    for (const pill of dramaPills) {
      expect(pill.isTestData).toBe(true);
      expect(pill.title.startsWith("Test feud:")).toBe(true);
      expect(pill.embedding).toBeNull();
    }
    for (const article of articles) {
      expect(article.isTestData).toBe(true);
      expect(article.title.toLowerCase()).toContain("test");
    }
    for (const clip of clips) {
      expect(clip.isTestData).toBe(true);
      expect(clip.transcriptJson.text.toLowerCase()).toContain("test");
    }
    for (const event of timelineEvents) {
      expect(event.isTestData).toBe(true);
      expect(event.headline.toLowerCase()).toContain("test");
    }
  });

  it("returns pills by heat and only approved articles", async () => {
    const repository = getRepository();
    const pills = await repository.getDramaPills();
    expect(pills.map((pill) => pill.heatScore)).toEqual([91, 84, 77, 62, 41, 12]);

    const pill = await repository.getPillBySlug(
      "test-creator-a-vs-test-creator-b",
    );
    expect(pill?.id).toBe("pill_test_ab");
    expect(await repository.getPillBySlug("missing")).toBeNull();

    const published = await repository.getArticles();
    expect(published.map((article) => article.slug)).not.toContain("test-article-pending");
    expect(published.map((article) => article.slug)).not.toContain("test-article-rejected");
    expect(published.length).toBeGreaterThan(0);
    expect(await repository.getArticles("pill_test_archived")).toHaveLength(1);
    expect(await repository.getArticleBySlug("test-article-pending")).toBeNull();
    expect(await repository.getArticleBySlug("test-article-rejected")).toBeNull();
    expect(
      (await repository.getArticleBySlug("test-article-lead"))?.factCheckStatus,
    ).toBe("approved");
  });

  it("orders the timeline and resolves videos through it", async () => {
    const repository = getRepository();
    const timeline = await repository.getTimeline("pill_test_ab");
    expect(timeline[0]?.eventType).toBe("SPARK");
    expect(timeline.map((event) => event.occurredAt).join()).toBe(
      [...timeline.map((event) => event.occurredAt)].sort().join(),
    );

    const clipsForPill = await repository.getClips("pill_test_ab");
    expect(clipsForPill.map((clip) => clip.id)).toEqual([
      "clip_test_a",
      "clip_test_b",
      "clip_test_reply",
    ]);
    expect((await repository.getClips()).length).toBeGreaterThan(2);

    const people = await repository.getPillEntities("pill_test_ab");
    expect(people.map((entity) => entity.displayName).sort()).toEqual([
      "Test Creator A",
      "Test Creator B",
    ]);
  });

  it("keeps the fixture homepage selection", async () => {
    const desk = await getHomeDesk();
    expect(desk.lead?.slug).toBe("test-article-lead");
    expect(desk.lead?.correctionsUrl).toBe("/corrections");
    expect(desk.rightNow.map((pill) => pill.id)).toEqual([
      "pill_test_ab",
      "pill_test_cd",
      "pill_test_e",
      "pill_test_gh",
    ]);
    expect(desk.videos.map((video) => video.id)).toEqual([
      "clip_test_a",
      "clip_test_b",
      "clip_test_c",
      "clip_test_e",
    ]);
    expect(desk.chrome.line).toContain("test feuds");
    expect(correctionsHrefFor("javascript:alert(1)")).toBe("/corrections");
    expect(correctionsHrefFor("https://example.test/note")).toBe("https://example.test/note");
  });
});

describe("repository selection", () => {
  it("rejects an unknown source", () => {
    vi.stubEnv("DATA_SOURCE", "postgres");
    expect(() => getRepository()).toThrow(/Unknown DATA_SOURCE/);
  });

  it("uses the hosted publishable key when supabase env is unset", () => {
    vi.stubEnv("DATA_SOURCE", "supabase");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(supabaseCredentials()).toEqual({
      url: hostedSupabaseUrl,
      anonKey: hostedPublishableKey,
    });
  });

  it("serves an empty desk when a custom supabase url has no key", async () => {
    vi.stubEnv("DATA_SOURCE", "supabase");
    vi.stubEnv("SUPABASE_URL", "https://example.test");
    vi.stubEnv("SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    await expect(getRepository().getDramaPills()).resolves.toEqual([]);
    const desk = await getHomeDesk();
    expect(desk.lead).toBeNull();
    expect(desk.rightNow).toEqual([]);
    expect(desk.heat).toEqual([]);
    expect(desk.chrome.activeFeuds).toBe(0);
  });
});

describe("cache policy", () => {
  it("names stable tags for later revalidation", () => {
    expect(cacheTags.pills).toBe("drama-pills");
    expect(cacheTags.pill("test-creator-a-vs-test-creator-b")).toBe(
      "drama-pill:test-creator-a-vs-test-creator-b",
    );
    expect(revalidateSeconds.pills).toBeGreaterThan(0);
    expect(revalidateSeconds.article).toBeGreaterThan(revalidateSeconds.pills);
  });
});

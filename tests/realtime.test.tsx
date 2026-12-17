import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PillLiveProvider } from "@/components/pill-live";
import { PairPill } from "@/components/pair-pill";
import { pillPatchFromRow } from "@/lib/data/pill-patch";
import { isHomepageRealtimeEnabled } from "@/lib/data/realtime";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("pill realtime", () => {
  it("maps a status and heat update and ignores an unknown badge", () => {
    expect(
      pillPatchFromRow({
        id: "pill_test_seed",
        status_pill: "NEW_VIDEO",
        heat_score: "81",
        heat_label: "Video",
      }),
    ).toEqual({
      id: "pill_test_seed",
      statusPill: "NEW_VIDEO",
      heatScore: 81,
      heatLabel: "Video",
    });
    expect(pillPatchFromRow({ id: "pill_test_seed", status_pill: "LIVE", heat_score: 10 })).toBeNull();
    expect(pillPatchFromRow({ id: "pill_test_seed", status_pill: "COOLING" })).toBeNull();
    expect(pillPatchFromRow(null)).toBeNull();
  });

  it("stays off unless the public anon pair is configured for supabase", () => {
    vi.stubEnv("DATA_SOURCE", "fixtures");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-anon-key");
    expect(isHomepageRealtimeEnabled()).toBe(false);

    vi.stubEnv("DATA_SOURCE", "supabase");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(isHomepageRealtimeEnabled()).toBe(true);

    vi.stubEnv("SUPABASE_URL", "https://example.test");
    expect(isHomepageRealtimeEnabled()).toBe(false);

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-anon-key");
    expect(isHomepageRealtimeEnabled()).toBe(true);

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("SUPABASE_URL", "https://example.test");
    vi.stubEnv("SUPABASE_ANON_KEY", "server-anon-key");
    expect(isHomepageRealtimeEnabled()).toBe(true);
  });

  it("renders the cached badge when the listener is disabled", () => {
    const html = renderToStaticMarkup(
      <PillLiveProvider enabled={false}>
        <PairPill
          href="/drama/test"
          status="NEW_RESPONSE"
          label="Test Creator A vs Test Creator B"
          pillId="pill_test_ab"
        />
      </PillLiveProvider>,
    );
    expect(html).toContain("New response");
    expect(html).toContain("Test Creator A vs Test Creator B");
  });
});

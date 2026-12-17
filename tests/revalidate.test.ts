import { afterEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
const revalidatePath = vi.fn();

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTag(...args),
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));

import { POST } from "@/app/api/revalidate/route";
import { secretsMatch } from "@/lib/revalidate/plan";

afterEach(() => {
  vi.unstubAllEnvs();
  revalidateTag.mockClear();
  revalidatePath.mockClear();
});

function request(body: unknown, secret?: string, header = "authorization") {
  const headers = new Headers({ "content-type": "application/json" });
  if (secret && header === "authorization") headers.set("authorization", `Bearer ${secret}`);
  if (secret && header === "x-revalidate-secret") headers.set("x-revalidate-secret", secret);
  return new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers,
    body: body === undefined ? "not-json" : JSON.stringify(body),
  });
}

describe("revalidate webhook", () => {
  it("returns 503 when the secret is unset and does not touch the cache", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    const response = await POST(request({ table: "drama_pill" }, "anything"));
    expect(response.status).toBe(503);
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns 401 for a missing or wrong secret", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "desk-secret");
    expect((await POST(request({ table: "drama_pill" }))).status).toBe(401);
    expect((await POST(request({ table: "drama_pill" }, "other-secret"))).status).toBe(401);
    const mismatched = new Request("http://localhost/api/revalidate", {
      method: "POST",
      headers: {
        authorization: "Bearer desk-secret",
        "x-revalidate-secret": "other-secret",
      },
      body: JSON.stringify({ table: "drama_pill" }),
    });
    expect((await POST(mismatched)).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("compares secrets without caring about length", () => {
    expect(secretsMatch("desk-secret", "desk-secret")).toBe(true);
    expect(secretsMatch("short", "desk-secret")).toBe(false);
  });

  it("returns 400 for an invalid payload", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "desk-secret");
    expect((await POST(request(undefined, "desk-secret"))).status).toBe(400);
    expect((await POST(request({ table: "users" }, "desk-secret"))).status).toBe(400);
    expect((await POST(request({ paths: ["https://example.test"] }, "desk-secret"))).status).toBe(400);
    expect((await POST(request({}, "desk-secret"))).status).toBe(400);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("revalidates the paths and tags for a pill, a video, and an article", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "desk-secret");
    const pill = await POST(
      request({ table: "drama_pills", slug: "test-creator-a-vs-test-creator-b" }, "desk-secret"),
    );
    expect(pill.status).toBe(200);
    const pillBody = await pill.json();
    expect(pillBody.paths).toEqual([
      "/",
      "/archive",
      "/drama/test-creator-a-vs-test-creator-b",
    ]);
    expect(pillBody.tags).toEqual([
      "drama-pills",
      "drama-pill:test-creator-a-vs-test-creator-b",
    ]);
    expect(revalidateTag).toHaveBeenCalledWith("drama-pills", { expire: 0 });
    expect(revalidatePath).toHaveBeenCalledWith("/");

    revalidateTag.mockClear();
    revalidatePath.mockClear();
    const video = await POST(
      request(
        { table: "clip", id: "clip_test_a", slug: "test-creator-a-vs-test-creator-b" },
        "desk-secret",
        "x-revalidate-secret",
      ),
    );
    expect(video.status).toBe(200);
    const videoBody = await video.json();
    expect(videoBody.paths).toContain("/videos");
    expect(videoBody.paths).toContain("/videos/clip_test_a");
    expect(videoBody.tags).toContain("clips");

    const article = await POST(
      request(
        {
          table: "article",
          slug: "test-article-lead",
          pillSlug: "test-creator-a-vs-test-creator-b",
        },
        "desk-secret",
      ),
    );
    const articleBody = await article.json();
    expect(articleBody.paths).toContain("/news/test-article-lead");
    expect(articleBody.paths).toContain("/drama/test-creator-a-vs-test-creator-b");
    expect(articleBody.tags).toContain("articles");
  });
});

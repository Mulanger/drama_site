import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const migrationDir = path.join(root, "supabase", "migrations");
const migrationPath = path.join(migrationDir, "20261217193000_drama_graph.sql");
const seedPath = path.join(root, "supabase", "seed.test.sql");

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

function withoutComments(sql: string): string {
  return sql.replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
}

describe("drama graph migration", () => {
  const sql = readFileSync(migrationPath, "utf8");
  const lowered = sql.toLowerCase();
  const statements = withoutComments(sql).toLowerCase();

  it("enables pgvector and creates the six graph tables", () => {
    expect(lowered).toContain("create extension if not exists vector");
    for (const table of [
      "public.entities",
      "public.drama_pills",
      "public.drama_pill_entities",
      "public.timeline_events",
      "public.clips",
      "public.articles",
    ]) {
      expect(lowered).toContain(`create table if not exists ${table}`);
      expect(lowered).toContain(`alter table ${table} enable row level security`);
    }
  });

  it("stores the presentation fields the desk renders", () => {
    expect(sql).toContain("'NEW_VIDEO'");
    expect(lowered).toContain("duration_sec");
    expect(lowered).toContain("caption_text");
    expect(lowered).toContain("caption_keyword");
    expect(lowered).toContain("original_private boolean not null default false");
    expect(lowered).toContain("monogram text not null");
    expect(sql).toContain("'periwinkle'");
    expect(lowered).toContain("corrections_url");
    expect(lowered).toContain("corrections_note");
    expect(lowered).toContain("pill_id text references public.drama_pills");
  });

  it("lets anon select, and hides unapproved articles", () => {
    expect(lowered).toContain("grant select on");
    expect(lowered).toContain("to anon, authenticated");
    expect(lowered).toContain(
      "revoke insert, update, delete, truncate on",
    );
    expect(lowered).toContain("from anon, authenticated, public");
    expect(lowered).toContain("create policy articles_select_approved");
    expect(lowered).toContain("using (fact_check_status = 'approved')");
    expect(lowered).not.toMatch(/create policy [\s\S]*for insert/);
    expect(lowered).not.toMatch(/create policy [\s\S]*for update/);
    expect(lowered).not.toMatch(/create policy [\s\S]*for delete/);
  });

  it("publishes drama_pills for realtime and avoids destructive sql", () => {
    expect(statements).toContain("alter publication supabase_realtime add table public.drama_pills");
    expect(statements).toContain("alter table public.drama_pills replica identity full");
    expect(statements).not.toMatch(/\bdrop\s+table\b/);
    expect(statements).not.toMatch(/\bdelete\s+from\b/);
    expect(statements).not.toMatch(/\btruncate\s+public\b/);
    expect(sql).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}/);
    for (const name of designNames) {
      expect(sql).not.toContain(name);
    }
  });

  it("keeps the optional seed out of the migrations folder", () => {
    const migrations = readdirSync(migrationDir);
    expect(migrations.some((name) => name.includes("seed"))).toBe(false);
    const seed = readFileSync(seedPath, "utf8");
    expect(seed).toContain("Test Creator A");
    expect(seed).toContain("test-article-seed-pending");
    expect(seed).toContain("OPTIONAL TEST SEED");
    expect(seed.toLowerCase()).not.toContain("delete from");
    for (const name of designNames) {
      expect(seed).not.toContain(name);
    }
  });
});

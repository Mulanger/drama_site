import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import config from "../tailwind.config";
import { colors, layout, radius, type as typeScale } from "@/lib/tokens";

const roots = ["app", "components", "lib"];
const allowedHexFiles = new Set([path.normalize("lib/tokens.ts")]);
const hexOrArbitrary =
  /#[0-9A-Fa-f]{3,8}\b|oklch\(|\[[^\]]*(\d+px|\d+rem|\d+em)\]/;

function sourceFiles(directory: string): string[] {
  const entries = readdirSync(directory);
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      files.push(...sourceFiles(fullPath));
      continue;
    }
    if (/\.(tsx?|css)$/.test(entry)) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("tokens", () => {
  it("keeps the spec colours and the page width", () => {
    expect(colors.ink).toBe("#121212");
    expect(colors.paper).toBe("#FAFAF8");
    expect(colors.surface).toBe("#FFFFFF");
    expect(colors.rule).toBe("#E6E5E1");
    expect(colors.ruleSoft).toBe("#EEEDE9");
    expect(colors.copy).toBe("#45453F");
    expect(colors.muted).toBe("#5E5E5A");
    expect(colors.quiet).toBe("#64645F");
    expect(colors.signal).toBe("#D92E20");
    expect(colors.reply).toBe("#2348D8");
    expect(colors.caption).toBe("#FFD23F");
    expect(colors.cooling).toBe("#E7ECF2");
    expect(colors.coolingInk).toBe("#2E4057");
    expect(colors.archived).toBe("#EEEDE9");
    expect(colors.archivedInk).toBe("#55554F");
    expect(colors.video).toBe("#17171B");
    expect(colors.tintClay).toBe("#F4DCCF");
    expect(colors.tintPeriwinkle).toBe("#D8E2F3");
    expect(colors.tintSage).toBe("#E2E8D3");
    expect(colors.tintLilac).toBe("#EFDDF0");
    expect(colors.tintSand).toBe("#F3E4B5");
    expect(colors.tintMint).toBe("#D3EAE3");
    expect(layout.maxWidth).toBe("1280px");
    expect(layout.pagePadding).toBe("32px");
    expect(layout.pagePaddingMobile).toBe("16px");
    expect(layout.touchTarget).toBe("44px");
    expect(radius.card).toBe("20px");
    expect(radius.hero).toBe("24px");
    expect(typeScale.display.fontSize).toBe("64px");
    expect(typeScale.display.fontWeight).toBe("600");
    expect(typeScale.headline.fontSize).toBe("40px");
    expect(typeScale.body.lineHeight).toBe("1.6");
    expect(typeScale.label.letterSpacing).toBe("0.08em");
    expect(typeScale.pill.letterSpacing).toBe("0.05em");
  });

  it("feeds colours and radii into the Tailwind theme", () => {
    const theme = config.theme?.extend;
    expect(theme?.colors && "ink" in theme.colors && theme.colors.ink).toBe(
      colors.ink,
    );
    expect(theme?.borderRadius && theme.borderRadius.card).toBe(radius.card);
    const source = readFileSync(
      path.join(process.cwd(), "tailwind.config.ts"),
      "utf8",
    );
    expect(source).toContain("maxWidth: layout.maxWidth");
    expect(source).not.toMatch(/spacing:\s*\{[^}]*page:/);
  });

  it("does not hard-code colours or one-off sizes outside the token module", () => {
    const offenders: string[] = [];
    for (const root of roots) {
      for (const file of sourceFiles(root)) {
        const relative = path.normalize(file);
        if (allowedHexFiles.has(relative)) {
          continue;
        }
        const source = readFileSync(file, "utf8");
        if (hexOrArbitrary.test(source)) {
          offenders.push(relative);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("does not link to Feuds from the shell", () => {
    const shell = sourceFiles("components")
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");
    expect(shell).not.toMatch(/Feuds/);
  });
});

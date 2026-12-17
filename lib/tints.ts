import type { CreatorTint } from "@/lib/data/types";

export type TintClasses = {
  bg: string;
  mark: string;
  ink: string;
  meta: string;
};

const tints: Record<CreatorTint, TintClasses> = {
  clay: {
    bg: "bg-tint-clay",
    mark: "text-tint-clay-mark",
    ink: "text-tint-clay-ink",
    meta: "text-tint-clay-meta",
  },
  periwinkle: {
    bg: "bg-tint-periwinkle",
    mark: "text-tint-periwinkle-mark",
    ink: "text-tint-periwinkle-ink",
    meta: "text-tint-periwinkle-meta",
  },
  sage: {
    bg: "bg-tint-sage",
    mark: "text-quiet",
    ink: "text-ink",
    meta: "text-quiet",
  },
  lilac: {
    bg: "bg-tint-lilac",
    mark: "text-quiet",
    ink: "text-ink",
    meta: "text-quiet",
  },
  sand: {
    bg: "bg-tint-sand",
    mark: "text-tint-sand-mark",
    ink: "text-tint-sand-ink",
    meta: "text-tint-sand-ink",
  },
  mint: {
    bg: "bg-tint-mint",
    mark: "text-tint-mint-mark",
    ink: "text-ink",
    meta: "text-quiet",
  },
  stone: {
    bg: "bg-tint-stone",
    mark: "text-tint-stone-mark",
    ink: "text-ink",
    meta: "text-quiet",
  },
  fog: {
    bg: "bg-tint-fog",
    mark: "text-tint-fog-mark",
    ink: "text-ink",
    meta: "text-quiet",
  },
  ash: {
    bg: "bg-tint-ash",
    mark: "text-tint-ash-mark",
    ink: "text-ink",
    meta: "text-quiet",
  },
};

export function tintClasses(tint: CreatorTint): TintClasses {
  return tints[tint];
}

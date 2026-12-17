/**
 * Design tokens for receipts.
 * This module is the only place colour and type values are written.
 * Tailwind reads it from tailwind.config.ts. Do not copy these values elsewhere.
 *
 * Values follow the UI kit and page designs. Where the written spec and the
 * design files disagree, the files win. Differences are listed in
 * docs/design-system.md.
 */

export const colors = {
  ink: "#121212",
  paper: "#FAFAF8",
  surface: "#FFFFFF",
  rule: "#E6E5E1",
  ruleSoft: "#EEEDE9",
  /** Body copy. Spec name: text-body. */
  copy: "#45453F",
  /** Spec text-muted, used for nav and kit captions. */
  muted: "#5E5E5A",
  /** Spec text-muted, the slightly lighter meta colour used on the pages. */
  quiet: "#64645F",
  signal: "#D92E20",
  reply: "#2348D8",
  caption: "#FFD23F",
  cooling: "#E7ECF2",
  coolingInk: "#2E4057",
  coolingDot: "#6F86A3",
  archived: "#EEEDE9",
  archivedInk: "#55554F",
  video: "#17171B",
  /** Monogram watermark inside a video frame. */
  videoMark: "#222228",
  /** Secondary copy on ink, such as the alerts band. */
  inverse: "#C9C9C4",
  /** Longform story paragraphs on the drama hub. */
  lede: "#2A2A26",
  /** Heat-list rank numbers. */
  rank: "#6E6E68",
  /** Heat bar fill while a story is cooling. */
  heatCool: "#A9B6C6",
  /** "Checked against the VOD" mark. Not for body text. */
  verified: "#1F7A4D",
  /**
   * Idle timeline dot. 3.47:1 on white, so it is a mark, not text.
   */
  timeline: "#8A8A84",
  captionBar: "#000000",
  /** Solid ring behind the latest timeline dot. Not a blur. */
  signalRing: "#F8D9D5",
  replyRing: "#DCE3FA",
  scrim: "rgba(0, 0, 0, 0.6)",
  chip: "rgba(255, 255, 255, 0.14)",
  tintClay: "#F4DCCF",
  tintClayMark: "#EDC6B2",
  tintClayInk: "#5C2410",
  tintClayMeta: "#7A3A22",
  tintPeriwinkle: "#D8E2F3",
  tintPeriwinkleMark: "#BFCFEA",
  tintPeriwinkleInk: "#17305F",
  tintPeriwinkleMeta: "#2D4A80",
  /** Kit swatch only. The pages never pair it with an ink colour. */
  tintSage: "#E2E8D3",
  /** Kit swatch only. The pages never pair it with an ink colour. */
  tintLilac: "#EFDDF0",
  tintSand: "#F3E4B5",
  tintSandMark: "#E5CD85",
  tintSandInk: "#5A4410",
  tintMint: "#D3EAE3",
  tintMintMark: "#B4D9CD",
  /** Neutral monogram field used on story thumbnails. */
  tintStone: "#E4E4E0",
  tintStoneMark: "#CFCFC9",
  tintFog: "#ECEBE7",
  tintFogMark: "#D9D8D3",
  tintAsh: "#E3E2DE",
  tintAshMark: "#D0CFCA",
} as const;

export type ColorToken = keyof typeof colors;

type TypeStyle = {
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  fontWeight: string;
  textTransform?: "uppercase";
};

export const type = {
  display: {
    fontSize: "64px",
    lineHeight: "1",
    letterSpacing: "-0.045em",
    fontWeight: "600",
  },
  headline: {
    fontSize: "40px",
    lineHeight: "1.12",
    letterSpacing: "-0.03em",
    fontWeight: "600",
  },
  dek: {
    fontSize: "19px",
    lineHeight: "1.5",
    letterSpacing: "0em",
    fontWeight: "400",
  },
  storyTitle: {
    fontSize: "26px",
    lineHeight: "1.15",
    letterSpacing: "-0.025em",
    fontWeight: "600",
  },
  mobileHeadline: {
    fontSize: "24px",
    lineHeight: "1.2",
    letterSpacing: "-0.025em",
    fontWeight: "600",
  },
  eventTitle: {
    fontSize: "19px",
    lineHeight: "1.35",
    letterSpacing: "-0.01em",
    fontWeight: "600",
  },
  cardTitle: {
    fontSize: "17px",
    lineHeight: "1.35",
    letterSpacing: "-0.01em",
    fontWeight: "600",
  },
  section: {
    fontSize: "30px",
    lineHeight: "1.2",
    letterSpacing: "-0.025em",
    fontWeight: "600",
  },
  title: {
    fontSize: "20px",
    lineHeight: "1.3",
    letterSpacing: "-0.015em",
    fontWeight: "600",
  },
  body: {
    fontSize: "16px",
    lineHeight: "1.6",
    letterSpacing: "0em",
    fontWeight: "400",
  },
  meta: {
    fontSize: "13px",
    lineHeight: "1.45",
    letterSpacing: "0em",
    fontWeight: "500",
  },
  metaSm: {
    fontSize: "12px",
    lineHeight: "1.45",
    letterSpacing: "0em",
    fontWeight: "500",
  },
  label: {
    fontSize: "11px",
    lineHeight: "1.3",
    letterSpacing: "0.08em",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  /** Status pills. The kit tracks these at 0.05em, not the 0.08em label. */
  pill: {
    fontSize: "11px",
    lineHeight: "1",
    letterSpacing: "0.05em",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  captionText: {
    fontSize: "11px",
    lineHeight: "1.2",
    letterSpacing: "0em",
    fontWeight: "600",
  },
  nav: {
    fontSize: "14px",
    lineHeight: "1.4",
    letterSpacing: "0em",
    fontWeight: "500",
  },
  ui: {
    fontSize: "14px",
    lineHeight: "1.6",
    letterSpacing: "0em",
    fontWeight: "400",
  },
  subhead: {
    fontSize: "15px",
    lineHeight: "1.5",
    letterSpacing: "0em",
    fontWeight: "500",
  },
  wordmark: {
    fontSize: "27px",
    lineHeight: "1",
    letterSpacing: "-0.045em",
    fontWeight: "700",
  },
  wordmarkFooter: {
    fontSize: "24px",
    lineHeight: "1",
    letterSpacing: "-0.045em",
    fontWeight: "700",
  },
  wordmarkMobile: {
    fontSize: "23px",
    lineHeight: "1",
    letterSpacing: "-0.045em",
    fontWeight: "700",
  },
  story: {
    fontSize: "17px",
    lineHeight: "1.7",
    letterSpacing: "0em",
    fontWeight: "400",
  },
  stat: {
    fontSize: "18px",
    lineHeight: "1.3",
    letterSpacing: "0em",
    fontWeight: "600",
  },
  promo: {
    fontSize: "32px",
    lineHeight: "1.15",
    letterSpacing: "-0.025em",
    fontWeight: "600",
  },
  micro: {
    fontSize: "10px",
    lineHeight: "1.2",
    letterSpacing: "0.06em",
    fontWeight: "600",
  },
  microNav: {
    fontSize: "10px",
    lineHeight: "1.2",
    letterSpacing: "0em",
    fontWeight: "500",
  },
  microNavCurrent: {
    fontSize: "10px",
    lineHeight: "1.2",
    letterSpacing: "0em",
    fontWeight: "600",
  },
  monogram: {
    fontSize: "320px",
    lineHeight: "1",
    letterSpacing: "-0.06em",
    fontWeight: "700",
  },
  monogramHub: {
    fontSize: "400px",
    lineHeight: "1",
    letterSpacing: "-0.06em",
    fontWeight: "700",
  },
  monogramMobile: {
    fontSize: "210px",
    lineHeight: "1",
    letterSpacing: "-0.06em",
    fontWeight: "700",
  },
  monogramVideo: {
    fontSize: "200px",
    lineHeight: "1",
    letterSpacing: "0em",
    fontWeight: "700",
  },
  monogramRow: {
    fontSize: "130px",
    lineHeight: "1",
    letterSpacing: "0em",
    fontWeight: "700",
  },
} as const satisfies Record<string, TypeStyle>;

export const layout = {
  maxWidth: "1280px",
  pagePadding: "32px",
  pagePaddingMobile: "16px",
  headerHeightMobile: "64px",
  headerPadStart: "18px",
  headerPadEnd: "12px",
  mobileNavHeight: "84px",
  touchTarget: "44px",
  gapTight: "20px",
  gap: "24px",
  gapLoose: "32px",
  gapSection: "40px",
} as const;

export const radius = {
  card: "20px",
  hero: "24px",
  video: "14px",
  videoTight: "12px",
  pill: "999px",
  chip: "6px",
  caption: "4px",
  badge: "5px",
  heat: "3px",
  /** Mobile lead card. The desktop card radius stays 20. */
  mobileCard: "18px",
} as const;

export const focus = {
  width: "2px",
  offset: "3px",
} as const;

export const font = {
  family: "Poppins",
  weights: [400, 500, 600, 700],
} as const;

export const tokens = {
  colors,
  type,
  layout,
  radius,
  focus,
  font,
} as const;

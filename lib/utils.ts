import { createCn } from "cn/config";

/**
 * Type-scale utilities share the `text-` prefix with colours.
 * Without this, class merging treats `text-nav` as a colour and drops
 * `text-surface`, which paints ink on ink.
 */
const typeScale = [
  "display",
  "headline",
  "dek",
  "section",
  "title",
  "story-title",
  "mobile-headline",
  "event-title",
  "card-title",
  "body",
  "meta",
  "meta-sm",
  "label",
  "pill",
  "caption-text",
  "nav",
  "ui",
  "subhead",
  "wordmark",
  "wordmark-footer",
  "wordmark-mobile",
  "story",
  "stat",
  "promo",
  "micro",
  "micro-nav",
  "micro-nav-current",
  "monogram",
  "monogram-hub",
  "monogram-mobile",
  "monogram-video",
  "monogram-row",
] as const;

export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: [...typeScale] }],
    },
  },
});

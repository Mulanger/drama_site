import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import { colors, focus, layout, radius, type as typeScale } from "./lib/tokens";

function kebab(value: string): string {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

const themeColors = Object.fromEntries(
  Object.entries(colors).map(([key, value]) => [kebab(key), value]),
);

const typeUtilities = Object.fromEntries(
  Object.entries(typeScale).map(([key, style]) => [
    `.text-${kebab(key)}`,
    {
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
      fontWeight: style.fontWeight,
      ...("textTransform" in style
        ? { textTransform: style.textTransform }
        : {}),
    },
  ]),
);

const cssVariables: Record<string, string> = {
  "--focus-width": focus.width,
  "--focus-offset": focus.offset,
  "--background": colors.paper,
  "--foreground": colors.ink,
  "--card": colors.surface,
  "--card-foreground": colors.ink,
  "--popover": colors.surface,
  "--popover-foreground": colors.ink,
  "--primary": colors.ink,
  "--primary-foreground": colors.surface,
  "--secondary": colors.paper,
  "--secondary-foreground": colors.ink,
  "--muted": colors.ruleSoft,
  "--muted-foreground": colors.muted,
  "--accent": colors.paper,
  "--accent-foreground": colors.ink,
  "--destructive": colors.signal,
  "--border": colors.rule,
  "--input": colors.rule,
  "--ring": colors.ink,
  "--radius": radius.card,
  "--chart-1": colors.signal,
  "--chart-2": colors.reply,
  "--chart-3": colors.caption,
  "--chart-4": colors.ink,
  "--chart-5": colors.quiet,
  "--sidebar": colors.surface,
  "--sidebar-foreground": colors.ink,
  "--sidebar-primary": colors.ink,
  "--sidebar-primary-foreground": colors.surface,
  "--sidebar-accent": colors.paper,
  "--sidebar-accent-foreground": colors.ink,
  "--sidebar-border": colors.rule,
  "--sidebar-ring": colors.ink,
};

for (const [key, value] of Object.entries(colors)) {
  cssVariables[`--${kebab(key)}`] = value;
}

/**
 * Named layout utilities are emitted by the plugin.
 * Tailwind's spacing scale also generates max-w-*, so a spacing key
 * called "page" would make max-w-page 32px instead of the page width.
 */
const layoutUtilities = {
  ".max-w-page": { maxWidth: layout.maxWidth },
  ".px-page": {
    paddingLeft: layout.pagePadding,
    paddingRight: layout.pagePadding,
  },
  ".px-page-mobile": {
    paddingLeft: layout.pagePaddingMobile,
    paddingRight: layout.pagePaddingMobile,
  },
  ".h-header": { height: layout.headerHeightMobile },
  ".ps-header-start": { paddingInlineStart: layout.headerPadStart },
  ".pe-header-end": { paddingInlineEnd: layout.headerPadEnd },
  ".h-mobile-nav": { height: layout.mobileNavHeight },
  ".pb-mobile-nav": { paddingBottom: layout.mobileNavHeight },
  ".min-h-touch": { minHeight: layout.touchTarget },
  ".min-w-touch": { minWidth: layout.touchTarget },
  ".size-touch": {
    width: layout.touchTarget,
    height: layout.touchTarget,
  },
  ".gap-tight": { gap: layout.gapTight },
  ".gap-base": { gap: layout.gap },
  ".gap-loose": { gap: layout.gapLoose },
  ".gap-section": { gap: layout.gapSection },
  ".border-vs": { borderWidth: "6px" },
  ".border-vs-hub": { borderWidth: "7px" },
  ".border-vs-mobile": { borderWidth: "5px" },
  ".basis-lead": { flexBasis: "600px" },
  ".basis-copy": { flexBasis: "560px" },
  ".basis-rail": { flexBasis: "440px" },
  ".halo-signal": { boxShadow: "0 0 0 5px var(--signal-ring)" },
  ".halo-reply": { boxShadow: "0 0 0 4px var(--reply-ring)" },
};

const config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: themeColors,
      borderRadius: {
        card: radius.card,
        hero: radius.hero,
        video: radius.video,
        "video-tight": radius.videoTight,
        pill: radius.pill,
        chip: radius.chip,
        caption: radius.caption,
        badge: radius.badge,
        heat: radius.heat,
        "mobile-card": radius.mobileCard,
      },
    },
  },
  plugins: [
    plugin(({ addBase, addUtilities }) => {
      addBase({
        ":root": cssVariables,
      });
      addUtilities({ ...typeUtilities, ...layoutUtilities });
    }),
  ],
} satisfies Config;

export default config;

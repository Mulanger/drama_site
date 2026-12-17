# Design system

receipts. is a light editorial news site. The look is flat: paper background, hairline rules, Poppins, and one red accent. No gradients, glass, glows, or heavy shadows.

`lib/tokens.ts` is the only place colour and type values are written. `tailwind.config.ts` reads that module and exposes it as Tailwind utilities and as the CSS variables shadcn uses. Do not paste a hex value or a one-off pixel size into a component. A unit test fails the build if `app/`, `components/`, or the rest of `lib/` does.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#121212` | Text, primary buttons |
| `paper` | `#FAFAF8` | Page background |
| `surface` | `#FFFFFF` | Cards, header, footer |
| `rule` | `#E6E5E1` | Borders |
| `rule-soft` | `#EEEDE9` | Quiet dividers, archived pill fill |
| `copy` | `#45453F` | Body copy (spec name: text-body) |
| `muted` | `#5E5E5A` | Nav, kit captions (spec: text-muted) |
| `quiet` | `#64645F` | Meta on the pages (spec: text-muted) |
| `signal` | `#D92E20` | New drama, the brand full stop, live |
| `reply` | `#2348D8` | New response |
| `caption` | `#FFD23F` | Subtitles and VOD flags |
| `cooling` / `cooling-ink` | `#E7ECF2` / `#2E4057` | Cooling pill |
| `cooling-dot` | `#6F86A3` | Dot inside the cooling pill |
| `archived` / `archived-ink` | `#EEEDE9` / `#55554F` | Archived pill |
| `video` | `#17171B` | Video frame |
| `video-mark` | `#222228` | Monogram inside a video frame |
| `inverse` | `#C9C9C4` | Secondary text on ink |
| `lede` | `#2A2A26` | Hub story paragraphs |
| `rank` | `#6E6E68` | Heat-list index |
| `heat-cool` | `#A9B6C6` | Heat bar while a story is cooling |
| `verified` | `#1F7A4D` | "Checked against the VOD" mark |
| `timeline` | `#8A8A84` | Idle timeline dot. Not for text |
| `caption-bar` | `#000000` | Subtitle chip on a video |
| `signal-ring` / `reply-ring` | `#F8D9D5` / `#DCE3FA` | Solid ring behind a timeline dot |
| `scrim` | `rgba(0, 0, 0, 0.6)` | Duration chip |
| `chip` | `rgba(255, 255, 255, 0.14)` | Platform chip on a video |

Creator tints from the kit, plus the ink and watermark shades the pages actually paint:

| Token | Value | Notes |
| --- | --- | --- |
| `tint-clay` | `#F4DCCF` | Mark `#EDC6B2`, ink `#5C2410`, meta `#7A3A22` |
| `tint-periwinkle` | `#D8E2F3` | Mark `#BFCFEA`, ink `#17305F`, meta `#2D4A80` |
| `tint-sage` | `#E2E8D3` | Kit swatch only. No ink pair in the files |
| `tint-lilac` | `#EFDDF0` | Kit swatch only. No ink pair in the files |
| `tint-sand` | `#F3E4B5` | Mark `#E5CD85`, ink `#5A4410` |
| `tint-mint` | `#D3EAE3` | Mark `#B4D9CD` |
| `tint-stone` | `#E4E4E0` | Mark `#CFCFC9`. Neutral thumbnail, not in the kit row |
| `tint-fog` | `#ECEBE7` | Mark `#D9D8D3`. Neutral thumbnail |
| `tint-ash` | `#E3E2DE` | Mark `#D0CFCA`. Neutral thumbnail |

Utilities are the token name: `bg-paper`, `text-copy`, `border-rule`, `text-tint-clay-ink`.

shadcn's semantic variables point at the same values: `--background` is paper, `--foreground` and `--primary` are ink, `--destructive` is signal, `--border` is rule, `--radius` is the card radius. There is no dark theme. The designs are light only.

## Type

Poppins 400, 500, 600 and 700, loaded with `next/font` and set as `--font-poppins`. The `font-sans` utility uses it.

| Class | Size / weight / tracking | Notes |
| --- | --- | --- |
| `text-display` | 64 / 600 / -0.045em, line-height 1 | Hub title |
| `text-headline` | 40 / 600 / -0.03em, line-height 1.12 | Lead headline |
| `text-section` | 30 / 600 / -0.025em, line-height 1.2 | Section heading. Line-height is not set in the files |
| `text-title` | 20 / 600 / -0.015em | Card and timeline titles |
| `text-body` | 16 / 400 / 1.6 | Articles and summaries |
| `text-meta` | 13 / 500 | Timestamps and counts |
| `text-meta-sm` | 12 / 500 | Smaller meta |
| `text-label` | 11 / 600 / +0.08em, uppercase | Section labels |
| `text-pill` | 11 / 600 / +0.05em, uppercase | Status pills |
| `text-nav` | 14 / 500 | Header and footer links |
| `text-ui` | 14 / 400 / 1.6 | Short card copy |
| `text-subhead` | 15 / 500 | Hub stats and the alerts band |
| `text-story` | 17 / 400 / 1.7 | Hub narrative |
| `text-stat` | 18 / 600 | Hub counts |
| `text-promo` | 32 / 600 / -0.025em, line-height 1.15 | Alerts band heading |
| `text-wordmark` | 27 / 700 / -0.045em | Desktop wordmark |
| `text-wordmark-footer` | 24 / 700 / -0.045em | Footer wordmark |
| `text-wordmark-mobile` | 23 / 700 / -0.045em | Mobile wordmark |
| `text-micro` | 10 / 600 / +0.06em | Video chips |
| `text-micro-nav` | 10 / 500 | Mobile bar, inactive |
| `text-micro-nav-current` | 10 / 600 | Mobile bar, current |

The wordmark is the lowercase word "receipts" plus a full stop in `signal`.

## Layout

| Token | Value |
| --- | --- |
| `max-w-page` | 1280px. Emitted as its own utility so the spacing scale cannot turn it into the 32px page padding |
| `px-page` | 32px |
| `px-page-mobile` | 16px |
| `h-header` | 64px mobile header |
| `ps-header-start` / `pe-header-end` | 18px / 12px, the mobile header insets from the file |
| `h-mobile-nav` / `pb-mobile-nav` | 84px |
| `min-h-touch` / `size-touch` | 44px |

Named gaps: `gap-tight` 20, `gap-base` 24, `gap-loose` 32, `gap-section` 40. Other spacing uses Tailwind's 4px scale.

Radii: `rounded-card` 20, `rounded-hero` 24, `rounded-video` 14, `rounded-video-tight` 12, `rounded-pill` full, `rounded-chip` 6, `rounded-caption` 4, `rounded-badge` 5, `rounded-heat` 3, `rounded-mobile-card` 18.

## Rules

- Flat surfaces. A timeline dot may use the solid `signal-ring` or `reply-ring` (a 4–5px ring in the files, not a blur). Do not add drop shadows, glows, gradients, or backdrop blur.
- Focus is a 2px `ink` outline, 3px offset, on `:focus-visible`.
- `prefers-reduced-motion: reduce` cuts animation, transition, and smooth scrolling to effectively none.
- Text must clear WCAG 2.1 AA. `timeline` (`#8A8A84`) is about 3.5:1 on white, so it is only a dot, never copy.
- Touch targets are at least 44px. The shadcn button sizes are all at least that tall, including the icon button.
- In interface copy, clips are called videos. The brand name "receipts." is the only use of that word. Do not add a Feuds link, including in the footer. Do not add Twitch, Kick, or YouTube as navigation tabs.

## Video frame

The closed frame is the dark `video` (`#17171B`) 16:9 box: platform and VOD timestamp chip, the Original private chip stacked under it when `original_private` is set, duration, the white play button, and the burned-in caption with `caption_keyword` in `caption`.

The play control is a real `<button>` (44px or larger, `aria-label` "Play {title}", visible focus ring from the global ink outline). Enter and Space activate it. That swaps the frame for the player without a transition, so `prefers-reduced-motion` has nothing extra to disable. The first paint has no iframe and, when `VIDEO_SOURCE` is `twitch_embed` or unset, no rendered MP4 URL in the document. The pre-play poster is the clip thumbnail when `thumbnail_url` is an `https` URL, and `/posters/frame.png` otherwise. A Twitch clip chip reads `TWITCH CLIP`. A Twitch VOD chip reads `TWITCH VOD` plus the timestamp.

`href` links the title line when `showMeta` is set. Otherwise it is a visually hidden "Open {title}" link. The play button is not nested in that link. `file="9x16"` selects the portrait file in `self_hosted` mode. `radius` is `video` or `video-tight`. Playback rules are in `docs/architecture.md`.
- Status pills from the kit: New drama (`signal`), New response (`reply`), New video (`ink`), Cooling, Archived. Pair pills open a drama hub.

## Where the files differ from the written spec

The design files win for visuals. These are the differences worth knowing:

- The kit artboard draws the display sample at 56px so it fits the frame, and labels it "Display 64 / 600". The drama hub title is actually 64px, so the token is 64.
- Title tracking is -0.015em in the kit. The spec listed size and weight only.
- Status pills track at 0.05em. Section labels track at 0.08em. The spec listed 0.08em for "Label" and did not separate the pill.
- Text-muted is two colours in the files: `#5E5E5A` (`muted`) and `#64645F` (`quiet`).
- The wordmark, promo heading (32px), story (17px), stat (18px), subhead (15px), nav (14px) and micro (10px) sizes are in the files and were not in the spec's type list.
- Section line-height is not set in the files. The token uses 1.2.
- Mobile lead cards use an 18px radius. Desktop cards stay at 20.
- The desktop footer in `Main.dc.html` links to "Feuds". That link is omitted on purpose. Platform names stay in the footer as text, not as tabs or links, because those destinations do not exist yet. Corrections, How heat works, and Contact are the same.
- The desktop utility bar (date, live counts, newsletter, sign in) and the "Right now" pill rail are page content, not part of this shell.
- The mobile alerts control in the file shows a red count dot. The shell does not, because there is no alert data.
- `NEW_VIDEO` is a status in the kit. The blueprint's `status_pill` enum is `NEW_DRAMA`, `NEW_RESPONSE`, `COOLING`, `ARCHIVED`. The TypeScript union includes `NEW_VIDEO` so the kit can be built. The database column does not have it yet.
- The homepage "Latest" row in the design has Twitch, Kick, YouTube and X filter chips. Those chips are omitted. The footer "Feuds" link is omitted, including the hub breadcrumb.
- The latest timeline dot is red with the solid `signal-ring` halo, including the short "story so far" list. The homepage file paints that last dot blue.
- Every video chip includes the platform and the VOD timestamp. Several frames in the files show only the platform.
- Every article meta line includes a corrections link. The files show time and reading length only.
- The utility bar counts come from the fixture graph (`5 test feuds on the desk · 10 test creators`). The file says "6 feuds active · 14 tracked creators live".
- Names on the pages are "Test Creator A" and the rest of that series. The files use placeholder creator names that are not shipped.
- Extra type sizes used by these pages: dek 19, story title 26, mobile headline 24, event title 19, card title 17, caption text 11, and the monogram sizes 130–400.
- The pages show duration, a burned-in caption, and an "original private" flag on videos. Those fields are on `clips` and on the `Clip` type. The play button opens the player described above.
- Sage and lilac tints have no derived ink in the files, so none was invented. Stone, fog, and ash are extra neutral fields taken from the homepage thumbnails.

# Architecture

This repository is the receipts. site: the Next.js app, the design tokens, the homepage and drama hubs, and a data layer that reads fixtures by default or Supabase when asked. The SQL migration is in the repo for review. It is not applied from CI.

## Stack

- Next.js 16 App Router, with Cache Components and Partial Prefetching turned on in `next.config.ts`.
- TypeScript in strict mode.
- Tailwind CSS 4. The theme is `tailwind.config.ts`, which imports `lib/tokens.ts`.
- shadcn/ui (Radix Nova preset), restyled so its CSS variables resolve to the tokens. The button lives in `components/ui/button.tsx`.
- Poppins 400/500/600/700 through `next/font` in `app/layout.tsx`.
- `@supabase/supabase-js` for read-only queries and the homepage Realtime listener. The client is created with the anon key. The service-role key is refused.

## Routes

| Path | What it renders |
| --- | --- |
| `/` | Homepage. Pill rail, lead, videos, heat board |
| `/drama/[slug]` | Drama hub |
| `/news/[slug]` | Approved article |
| `/videos`, `/videos/[id]` | Video index and one video |
| `/archive` | Archived pills |
| `/search` | Search shell |
| `/following`, `/account` | Mobile bar destinations |
| `/api/revalidate` | `POST` webhook for on-demand revalidation |

The header is Latest, Videos, Archive, search, and Get alerts. There is no Feuds link and there are no platform tabs. The mobile bar is Home, Videos, Following, Account.

The header and mobile bar read the pathname, which Cache Components treats as runtime data. They sit inside `<Suspense>` in the layout, with a static fallback of the same size so the shell can prerender.

## Data layer

`lib/data` is the only way pages should read the drama graph.

```
lib/data/types.ts            domain types
lib/data/repository.ts       DramaRepository
lib/data/fixtures.ts         seeded records, every one isTestData: true
lib/data/fixtures-source.ts  the default repository
lib/data/supabase-source.ts  read-only Supabase repository
lib/data/map-rows.ts         row to domain mapping
lib/data/index.ts            getRepository()
lib/data/cache-policy.ts     cache tags and revalidate windows
lib/data/realtime.ts         whether the homepage listener should run
```

`getRepository()` looks at `DATA_SOURCE`:

- Empty or `fixtures` returns the in-memory repository. CI, Playwright, and local dev use this. No Supabase credentials are required. CI sets `DATA_SOURCE=fixtures` because a production build with `DATA_SOURCE` unset reads Supabase.
- `supabase` builds the read-only client. The public project URL and publishable key in `lib/data/source-mode.ts` are the default. `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` override them. A different URL with no key serves an empty desk instead of the fixtures, and a service-role JWT still throws. Hosted pages wait until the request.
- Anything else throws.

Server reads accept `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`, and `SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The unprefixed names win when both are set. The homepage listener receives that same anon or publishable key from the server at request time. It must not be a service-role key. Row Level Security is what keeps that key safe.

### Schema

`supabase/migrations/20261217193000_drama_graph.sql` creates the blueprint tables plus the fields the desk already renders. Apply it by hand after review. Do not treat a green CI run as an applied migration.

| Table | Columns the site reads |
| --- | --- |
| `entities` | id, display name, aliases, platform handles, cutout, monogram, tint, channel label |
| `drama_pills` | id, slug, title, status, summary, heat, embedding `vector(1536)`, last activity, dek, heat label, started at |
| `drama_pill_entities` | pill id, entity id, position |
| `timeline_events` | id, pill id, event type, time, headline, summary, clip id, article id |
| `clips` | platform, VOD id, offset, 16:9 and 9:16 URLs (empty when `VIDEO_SOURCE` is `twitch_embed`), transcript, thumbnail, duration seconds, caption, caption keyword, `original_private`, optional pill id, entity id, title, live flag |
| `articles` | pill id, slug, title, MDX, hero, fact-check status, published time, dek, byline, read minutes, highlight, corrections URL, corrections note |

`status_pill` is `NEW_DRAMA`, `NEW_RESPONSE`, `NEW_VIDEO`, `COOLING`, or `ARCHIVED`. `tint` is one of `clay`, `periwinkle`, `sage`, `lilac`, `sand`, `mint`, `stone`, `fog`, `ash`. `original_private` maps to `sourceRemoved` and draws the Original private chip. `duration_sec` is formatted as `m:ss`.

Ids are text (`ent_…`, `pill_…`, `clip_…`) so they match the TypeScript models. `position` on the join table is the left-to-right order of a pair. `pgvector` is installed in the `extensions` schema. The embedding index is HNSW with cosine distance, and only rows that have an embedding are indexed.

Polls are still fixture-only. There is no polls table.

`supabase/seed.test.sql` is optional and is not a migration. It inserts Test Creator A and Test Creator B, one approved article, and drafts that anon must not see. Load it with `psql` against a scratch database if you want to check the policies. The file's header has the `set local role anon` check.

Relative times still use the fixture timestamp in `lib/format.ts`, so screenshot labels stay stable. The header date, the feud day count, and the timeline "Today" label use that same clock in fixture mode and the real UTC time when `DATA_SOURCE=supabase`. A live database renders through the same components: when the fixture ids are absent, the homepage uses the hottest pills and the newest approved article. The hub "Started" date comes from `started_at`, then the earliest timeline `occurred_at`.

### Row Level Security

RLS is enabled on all six tables. `anon` and `authenticated` have `SELECT` only. Insert, update, delete, and truncate are revoked from `anon`, `authenticated`, and `PUBLIC`. There are no write policies.

`articles_select_approved` is the only select policy on `articles`, and it requires `fact_check_status = 'approved'`. Drafts, pending, rejected, and needs-review rows are invisible to PostgREST even if a query forgets the filter. The repository also adds `.eq("fact_check_status", "approved")` and drops any other status while mapping. New articles default to `pending`.

`service_role` keeps select, insert, update, and delete for newsroom jobs. That role bypasses RLS. The website never uses it. A JWT whose `role` claim is `service_role` is rejected before a client is created.

`drama_pills` is added to the `supabase_realtime` publication when that publication exists, and its replica identity is `full`, so an update payload includes status and heat.

### Fact-check gate

`getArticles` and `getArticleBySlug` return an article only when `factCheckStatus` is `approved`. Pending and rejected fixture rows stay in the fixture file so the filter can be tested, and they are not returned.

### Fixtures

Every fixture sets `isTestData: true`. Names are "Test Creator A" and titles start with "Test feud:" or "Test article:". Embeddings are `null`. The fixture module throws on import if a record is not flagged as test data.

Clips are ordered by the pill's timeline. `clips.pill_id` is there for hub queries, and `getClips(pillId)` still follows timeline order so it matches the fixtures.

## Caching and revalidation

Cache Components makes data dynamic unless a read is explicitly cached. The pages that read the repository wrap the read:

```tsx
async function loadHome() {
  "use cache";
  cacheLife("minutes");
  cacheTag(cacheTags.pills);
  return getHomeDesk();
}
```

Tags from `lib/data/cache-policy.ts`:

- `drama-pills` for the homepage and the archive
- `drama-pill:<slug>` for one hub
- `articles` for approved articles
- `clips` for videos

Suggested windows, also exported from `cache-policy.ts`:

- Pills and videos: 60 seconds.
- Articles: 300 seconds.

Do not cache a read that depends on cookies or headers. Pass those values in as arguments, or keep the read outside `"use cache"`.

### `POST /api/revalidate`

Newsroom agents call this after a pill, timeline event, clip, or article changes. `updateTag` only works inside a Server Action, so the route calls `revalidateTag(tag, { expire: 0 })` and `revalidatePath(path)`. The next request misses instead of serving a stale pill.

Auth, in order:

| Status | When |
| --- | --- |
| 503 | `REVALIDATE_SECRET` is unset or blank. The cache is not touched. |
| 401 | The secret is missing, wrong, or the bearer token and `x-revalidate-secret` disagree. Comparison is SHA-256 then `timingSafeEqual`. |
| 400 | The body is not a JSON object, the table name is unknown, a slug or path is invalid, or there is nothing to revalidate. |
| 200 | `{ revalidated: true, paths, tags }` |

Send the secret as `Authorization: Bearer <REVALIDATE_SECRET>` or `x-revalidate-secret`. Do not put it in the body.

```http
POST /api/revalidate
Authorization: Bearer <REVALIDATE_SECRET>
Content-Type: application/json

{ "table": "drama_pill", "slug": "test-creator-a-vs-test-creator-b" }
```

`table` accepts `drama_pill` / `drama_pills`, `timeline_event` / `timeline_events`, `clip` / `clips`, and `article` / `articles`.

| table | Tags | Paths |
| --- | --- | --- |
| `drama_pill` | `drama-pills`, and `drama-pill:<slug>` when `slug` is set | `/`, `/archive`, `/drama/<slug>` |
| `timeline_event` | pills, clips, articles, and the pill tag when `slug` is the hub slug | `/`, `/videos`, `/archive`, `/drama/<slug>` |
| `clip` | `clips`, `drama-pills`, and the pill tag when `slug` is set | `/`, `/videos`, `/videos/<id>`, `/drama/<slug>` |
| `article` | `articles`, `drama-pills`, and `drama-pill:<pillSlug>` | `/`, `/news/<slug>`, `/drama/<pillSlug>` |

`slug`, `pillSlug`, and `id` are optional. `paths` and `tags` can be added on top of the derived set. Paths must start with `/` and must not contain `..`. Tags are lowercase letters, digits, colon, underscore, and hyphen, up to 256 characters. At most 32 explicit paths or tags.

Example for a published article:

```json
{
  "table": "article",
  "slug": "test-article-lead",
  "pillSlug": "test-creator-a-vs-test-creator-b"
}
```

## Realtime

When `DATA_SOURCE=supabase` and the URL plus anon key are set (unprefixed names, or the `NEXT_PUBLIC_` pair) to a non-service-role key, the homepage wraps the desk in `PillLiveProvider` and passes that publishable key from the server. That client subscribes to `UPDATE` on `public.drama_pills` and patches status and heat on pills already on the page. The pair label is not rebuilt, so a brand-new pill still waits for revalidation.

The listener is a no-op in fixture mode and when the key is missing. Unmount calls `removeChannel`. Updates replace text. They do not animate, so a reduced-motion preference has nothing to disable.

The server repository does not open a Realtime channel. Already-open homepages use the listener. The next navigation uses the revalidated cache.

## Environment

See `.env.example`. Leave every secret empty in git.

| Variable | Purpose |
| --- | --- |
| `DATA_SOURCE` | `fixtures` (default when empty) or `supabase` |
| `SUPABASE_URL` | Project URL for server reads |
| `SUPABASE_ANON_KEY` | Anon key for server reads. Never a service-role key |
| `NEXT_PUBLIC_SUPABASE_URL` | Same project URL, inlined for the homepage listener |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same anon key, inlined for the homepage listener |
| `REVALIDATE_SECRET` | Bearer secret for `POST /api/revalidate` |
| `VIDEO_SOURCE` | `twitch_embed` (default when empty) or `self_hosted`. Anything else throws at render |
| `NEXT_PUBLIC_VIDEO_SOURCE` | Optional fallback used only when `VIDEO_SOURCE` is empty. The browser does not read the mode |
| `TWITCH_EMBED_PARENTS` | Optional comma-separated hostnames for Twitch's `parent` parameter |
| `SITE_URL` | Optional site origin. Its hostname is added as a Twitch parent |
| `NEXT_PUBLIC_SITE_URL` | Same, added after `SITE_URL` when the hostnames differ |

Copy `.env.example` to `.env.local` for local overrides. Do not commit that file.

## Playback

`lib/video-source.ts` decides how a video opens. `lib/video-config.ts` reads the variables on the server. `VideoFrame` passes a small playback object into the client player. In `twitch_embed` mode that object has no `cdn_mp4_url_16x9` and no `cdn_mp4_url_9x16`, and those strings are not written into the HTML.

- Empty or `twitch_embed`: Twitch's player. `self_hosted`: the rendered MP4.
- `original_private` maps to `sourceRemoved`. In `twitch_embed` mode the frame keeps the Original private chip and does not mount an iframe. After the play button, a private Twitch video says "Original Twitch video is private or removed." A private video from another platform says "Original video is private or removed."
- A Twitch VOD id (digits, `v` plus digits, or a `twitch.tv/videos/<digits>` URL) becomes `https://player.twitch.tv/?video=<id>&time=<XhYmZs>&parent=<host>&autoplay=true`. `0` seconds is `0h00m00s`. Forty-five seconds is `0h00m45s`. `4325` is `1h12m05s`.
- Any other Twitch slug, or a `clips.twitch.tv/<slug>` / `twitch.tv/.../clip/<slug>` URL, becomes `https://clips.twitch.tv/embed?clip=<slug>&parent=<host>&autoplay=true`.
- Kick and YouTube, and a Twitch id that cannot be parsed, show a short notice. They do not fall through to the rendered file.
- `self_hosted` mounts `<video controls playsInline preload="none">` on the 16:9 file, or the 9:16 file when `VideoFrame` is passed `file="9x16"`. An empty URL shows "This video file is not available." The player poster is `thumbnail_url` when it is set.
- Before play, the frame shows `thumbnail_url` when it is an `https` URL. A missing, empty, or failed thumbnail uses `/posters/frame.png` on the `video` background. External thumbnails are a plain `<img>` so an unlisted CDN host does not go through `next/image`. `images.remotePatterns` still allows Twitch, Kick, and YouTube CDNs.
- The platform chip uses `classifyTwitchSource`. A Twitch clip (slug or clip URL) is `TWITCH CLIP` with no offset. A Twitch VOD (digits, `v` plus digits, or `/videos/<digits>`) is `TWITCH VOD · <timestamp>`.
- `mapClip` stores `""` when `cdn_mp4_url_16x9` or `cdn_mp4_url_9x16` is null or empty and `VIDEO_SOURCE` is `twitch_embed`. `self_hosted` still rejects those rows.

Parents, in order: `TWITCH_EMBED_PARENTS`, the `SITE_URL` host, the `NEXT_PUBLIC_SITE_URL` host, then `window.location.hostname` once the player actually opens. Duplicates are dropped. If that list is empty, the parent is `localhost`. The player is not in the first paint, so the hostname is read on click and there is no server/client mismatch.

The play control is a button. Enter and Space activate it. The iframe (or the `<video>`) is mounted only then, so the first load does not request Twitch and does not include the rendered file in `twitch_embed` mode.

Prerendered pages capture `VIDEO_SOURCE` from the build environment. Leave it unset to ship `twitch_embed`. Set it before `next build` to ship `self_hosted`.

## Pages

`app/page.tsx` renders the homepage from `getHomeDesk()`. Below the `md` breakpoint the first screen follows the mobile file: right-now pills, the lead card, and a horizontal video row. At `md` and up it follows the desktop file: lead, side video, side story, heat board, video row, story list, story-so-far, and the follow band.

`app/drama/[slug]/page.tsx` renders one hub from `getHubDesk(slug)`. Unknown slugs 404. Article and video routes render the approved article or the video, including publish time, a corrections link, and the platform chip. The corrections href is `corrections_url` when it is a relative path or an `https` URL, and `/corrections` otherwise.

`/dev/kit` is an unlinked page used for component snapshots. It is marked `noindex`.

## What is left

- A person applies the migration and, if useful, the optional seed. This pull request does not run either against Supabase.
- Set the env vars on the host that should read live data. Production stays on fixtures until that choice is explicit.
- Polls are not stored.
- Relative times still use the fixture clock so the screenshots stay stable.
- A new pill does not insert itself into the rail over Realtime. The webhook refreshes the cached page, and the next visit picks it up.

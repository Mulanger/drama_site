# Architecture

This repository is the receipts. site. This pass is the foundation: the Next.js app, the design tokens, the route shells, and a data layer that can be swapped from fixtures to Supabase. It does not render stories, drama hubs, or video players.

## Stack

- Next.js 16 App Router, with Cache Components and Partial Prefetching turned on in `next.config.ts`.
- TypeScript in strict mode.
- Tailwind CSS 4. The theme is `tailwind.config.ts`, which imports `lib/tokens.ts`.
- shadcn/ui (Radix Nova preset), restyled so its CSS variables resolve to the tokens. The button lives in `components/ui/button.tsx`.
- Poppins 400/500/600/700 through `next/font` in `app/layout.tsx`.

## Routes

| Path | What it is now |
| --- | --- |
| `/` | Latest shell |
| `/drama/[slug]` | Drama hub shell |
| `/news/[slug]` | Article shell |
| `/videos`, `/videos/[id]` | Video shells |
| `/archive` | Archive shell |
| `/search` | Search shell |
| `/following`, `/account` | Destinations for the mobile bar. Not in the original route list |
| `/api/revalidate` | `POST` returns 501 |

The header is Latest, Videos, Archive, search, and Get alerts. There is no Feuds link and there are no platform tabs. The mobile bar is Home, Videos, Following, Account.

The header and mobile bar read the pathname, which Cache Components treats as runtime data. They sit inside `<Suspense>` in the layout, with a static fallback of the same size so the shell can prerender.

## Data layer

`lib/data` is the only way pages should read the drama graph.

```
lib/data/types.ts            entities, pills, joins, timeline, clips, articles
lib/data/repository.ts       DramaRepository
lib/data/fixtures.ts         seeded records, every one isTestData: true
lib/data/fixtures-source.ts  the repository used today
lib/data/supabase-source.ts  read-only stub
lib/data/index.ts            getRepository()
lib/data/cache-policy.ts     cache tags and revalidate windows
```

`getRepository()` looks at `DATA_SOURCE`:

- `fixtures` (the default) returns the in-memory repository.
- `supabase` constructs the stub. It throws immediately if `SUPABASE_URL` or `SUPABASE_ANON_KEY` is missing. If both are set, every method throws "not implemented". It does not open a connection and it never prints the key.
- Anything else throws.

The interfaces follow the blueprint tables:

- `entities`: id, display name, aliases, Twitch handles, Kick handles, YouTube channel ids, X handles, cutout URL.
- `drama_pills`: id, slug, title, status, summary markdown, heat score, embedding, last activity.
- `drama_pill_entities`: pill id, entity id.
- `timeline_events`: id, pill id, event type (`SPARK`, `RESPONSE`, `CLIP`, `ARTICLE`), time, headline, summary, clip id, article id.
- `clips`: id, source platform, source VOD id, offset, 16:9 and 9:16 URLs, transcript JSON, thumbnail.
- `articles`: id, pill id, slug, title, MDX, hero image, fact-check status, published time.

`statusPill` also allows `NEW_VIDEO`, which the UI kit draws and the database enum does not have yet.

Clips are not stored with a pill id. `getClips(pillId)` walks that pill's timeline and returns the clips those events point at, in event order. `getClips()` returns every clip.

### Fact-check gate

`getArticles` and `getArticleBySlug` return an article only when `factCheckStatus` is `approved`. Pending, rejected, and needs-review rows stay in the fixture file so the filter can be tested, and they are not returned. The Supabase implementation has to apply the same filter in the query, not after rendering.

### Fixtures

Every fixture sets `isTestData: true`. Names are "Test Creator A" and titles start with "Test feud:" or "Test article:". Do not use the names from the design files. Embeddings are `null`. The production column is `vector(1536)`.

The fixture module throws on import if a record is not flagged as test data.

## Caching and revalidation

Cache Components makes data dynamic unless a read is explicitly cached. When pages start calling the repository, wrap the read:

```tsx
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags, revalidateSeconds } from "@/lib/data/cache-policy";
import { getRepository } from "@/lib/data";

export async function loadPills() {
  "use cache";
  cacheLife({ stale: revalidateSeconds.pills, revalidate: revalidateSeconds.pills, expire: 3600 });
  cacheTag(cacheTags.pills);
  return getRepository().getDramaPills();
}
```

Use `cacheTags.pill(slug)` for one hub, `cacheTags.articles` for approved articles, and `cacheTags.clips` for videos.

Suggested windows, also exported from `cache-policy.ts`:

- Pills and videos: 60 seconds.
- Articles: 300 seconds.

That is the time-based stand-in for ISR. On-demand invalidation comes later: a trusted caller hits `POST /api/revalidate` with `REVALIDATE_SECRET`, and the route calls `revalidateTag` for the tags above. `updateTag` is only available inside a Server Action, so the route uses `revalidateTag`. Today the route returns 501 and does not read the secret or touch the cache.

Do not cache a read that depends on cookies or headers. Pass those values in as arguments, or keep the read outside `"use cache"`.

The Supabase client, when it is added, stays on the server. `SUPABASE_ANON_KEY` must not be prefixed with `NEXT_PUBLIC_`. Use a read-only key, never a service-role key.

## Environment

See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `DATA_SOURCE` | `fixtures` or `supabase` |
| `SUPABASE_URL` | Project URL. Empty until the database is connected |
| `SUPABASE_ANON_KEY` | Read-only key. Empty until then |
| `REVALIDATE_SECRET` | Future bearer secret for `/api/revalidate` |

## Pages

`app/page.tsx` renders the homepage from `getHomeDesk()`. Below the `md` breakpoint the first screen follows the mobile file: right-now pills, the lead card, and a horizontal video row. At `md` and up it follows the desktop file: lead, side video, side story, heat board, video row, story list, story-so-far, and the follow band.

`app/drama/[slug]/page.tsx` renders one hub from `getHubDesk(slug)`. Unknown slugs 404. Article and video routes render the approved article or the video, including publish time, a corrections link, the platform, and the VOD timestamp.

`/dev/kit` is an unlinked page used for component snapshots. It is marked `noindex`.

Presentation fields that are not columns in the blueprint yet live on the fixture records: monogram, tint, channel label, dek, heat label, duration, caption, caption keyword, source-removed, and the poll. `getArticles` still drops anything that is not `approved`.

## What is left for later passes

- The real Supabase queries, the fact-check filter in SQL, and on-demand revalidation. The presentation fields above need a migration before they can come from the database. `POST /api/revalidate` still returns 501.

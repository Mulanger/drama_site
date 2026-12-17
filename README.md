# receipts.

A news site about drama between livestreamers on Twitch, Kick, and YouTube Live.

This repository currently holds the foundation: Next.js, the design tokens, the route shells, and a swappable data layer. Stories, drama hubs, and video pages are not built yet.

## Scripts

```bash
npm run dev        # local dev server
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
npm run lint
npm test           # Vitest
npm run test:e2e   # Playwright smoke, axe, and visual snapshots
npm run lhci       # Lighthouse mobile budget (needs a production build)
```

`test:e2e` and `lhci` start `next start` on port 3000, so build first and leave that port free. End-to-end tests need Chromium:

```bash
npx playwright install --with-deps chromium
```

## Environment

Copy `.env.example` to `.env.local` if you need to change the data source. The default is `DATA_SOURCE=fixtures`. Leave the Supabase values empty. Do not commit a filled-in env file, and do not put a service-role key in `SUPABASE_ANON_KEY`.

## Data

`lib/data` exposes `getRepository()`. Fixtures are obviously fake (`isTestData: true`, names like "Test Creator A"). Only articles with `fact_check_status = approved` are returned. The Supabase repository is a stub that checks the env vars and throws on every read.

## Design

Tokens live in `lib/tokens.ts` and are documented in `docs/design-system.md`. The app structure and the caching plan are in `docs/architecture.md`.

In the interface, clips are called videos. The brand is `receipts.` with a red full stop. The header is Latest, Videos, and Archive. There is no Feuds link.

## CI

`.github/workflows/ci.yml` runs on pull requests: typecheck, lint, Vitest, the production build, Playwright (including axe and screenshots), and the Lighthouse budget (LCP under 2.5s and CLS under 0.1 on mobile).

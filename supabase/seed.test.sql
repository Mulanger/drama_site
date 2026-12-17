-- OPTIONAL TEST SEED. Not a migration.
-- Do not move this file into supabase/migrations. Applying the migration does not load it.
-- Every row is fake. Names are Test Creator A and Test Creator B.
-- Load it only in a local or scratch database, as a role that bypasses RLS:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/seed.test.sql
--
-- Then confirm anon can read the approved article and nothing else, and cannot write:
--   begin;
--   set local role anon;
--   select slug, fact_check_status from public.articles order by slug;
--   -- expect one row: test-article-seed-approved / approved
--   insert into public.entities (id, display_name, monogram, tint)
--     values ('ent_should_fail', 'Test Creator A', 'A', 'clay');
--   -- expect a permission or row-level security error
--   rollback;

insert into public.entities (
  id, display_name, aliases, twitch_handles, kick_handles, yt_channel_ids, x_handles,
  cutout_png_url, monogram, tint, channel_label, is_test_data
) values
  (
    'ent_test_creator_a', 'Test Creator A', array['test creator a'], array['test_creator_a'],
    array[]::text[], array['UCtestcreatorA'], array['@testcreatorA'],
    null, 'A', 'clay', 'Twitch · Just Chatting', true
  ),
  (
    'ent_test_creator_b', 'Test Creator B', array['test creator b'], array[]::text[],
    array['test_creator_b'], array['UCtestcreatorB'], array['@testcreatorB'],
    null, 'B', 'periwinkle', 'Kick · IRL', true
  )
on conflict (id) do nothing;

insert into public.drama_pills (
  id, slug, title, status_pill, summary_md, heat_score, embedding,
  last_activity_at, dek, heat_label, started_at, is_test_data
) values (
  'pill_test_seed',
  'test-creator-a-vs-test-creator-b-seed',
  'Test feud: seed pill',
  'NEW_VIDEO',
  'Test summary for the seed pill. This is not a real story.',
  70,
  null,
  '2026-12-17T17:00:00Z',
  'A test seed so the read path has one pill.',
  'Video',
  '2026-12-17T16:00:00Z',
  true
)
on conflict (id) do nothing;

insert into public.drama_pill_entities (pill_id, entity_id, position, is_test_data) values
  ('pill_test_seed', 'ent_test_creator_a', 0, true),
  ('pill_test_seed', 'ent_test_creator_b', 1, true)
on conflict (pill_id, entity_id) do nothing;

insert into public.clips (
  id, source_platform, source_vod_id, vod_offset_sec, cdn_mp4_url_16x9, cdn_mp4_url_9x16,
  transcript_json, thumbnail_url, duration_sec, caption_text, caption_keyword,
  original_private, pill_id, entity_id, title, is_live, is_test_data
) values (
  'clip_test_seed',
  'twitch',
  'test-vod-seed',
  90,
  'https://example.test/videos/test-seed-16x9.mp4',
  'https://example.test/videos/test-seed-9x16.mp4',
  '{"text":"This is test transcript text.","words":[{"text":"test","startSec":0,"endSec":0.4}]}'::jsonb,
  null,
  41,
  'She took the whole timer, chat',
  'whole',
  true,
  'pill_test_seed',
  'ent_test_creator_a',
  'Test seed video',
  false,
  true
)
on conflict (id) do nothing;

insert into public.articles (
  id, pill_id, slug, title, mdx_content, hero_image_url, fact_check_status, published_at,
  dek, byline, read_minutes, highlight, corrections_url, corrections_note, is_test_data
) values
  (
    'article_test_seed_approved',
    'pill_test_seed',
    'test-article-seed-approved',
    'Test article: approved seed',
    'Test article body. Not a real quote.',
    null,
    'approved',
    '2026-12-17T17:00:00Z',
    'Approved test copy for the seed.',
    'Receipts Desk',
    3,
    null,
    '/corrections',
    null,
    true
  ),
  (
    'article_test_seed_pending',
    'pill_test_seed',
    'test-article-seed-pending',
    'Test article: pending seed',
    'Pending test body that anon must not read.',
    null,
    'pending',
    null,
    'Pending test copy.',
    'Receipts Desk',
    1,
    null,
    '/corrections',
    null,
    true
  ),
  (
    'article_test_seed_rejected',
    'pill_test_seed',
    'test-article-seed-rejected',
    'Test article: rejected seed',
    'Rejected test body that anon must not read.',
    null,
    'rejected',
    null,
    'Rejected test copy.',
    'Receipts Desk',
    1,
    null,
    '/corrections',
    null,
    true
  )
on conflict (id) do nothing;

insert into public.timeline_events (
  id, pill_id, event_type, occurred_at, headline, summary, clip_id, article_id, is_test_data
) values (
  'event_test_seed',
  'pill_test_seed',
  'CLIP',
  '2026-12-17T17:00:00Z',
  'Test seed video lands on the desk',
  'Fixture copy for the optional seed.',
  'clip_test_seed',
  'article_test_seed_approved',
  true
)
on conflict (id) do nothing;

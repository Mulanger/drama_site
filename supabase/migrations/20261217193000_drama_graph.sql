-- Drama graph for receipts.
-- Review and apply by hand. This repository does not run the file.
-- Safe to run again: objects are created only when missing, policies are
-- replaced in place, and this file does not drop tables or delete rows.
--
-- Public read model:
--   anon and authenticated may SELECT.
--   articles are visible only when fact_check_status = 'approved'.
--   anon, authenticated, and PUBLIC have no INSERT, UPDATE, or DELETE.
-- service_role keeps DML for newsroom jobs. The website must not use that key.
--
-- pgvector is installed in the extensions schema, matching Supabase.
-- If vector is already installed in another schema, move it before applying.

create schema if not exists extensions;
create schema if not exists private;

create extension if not exists vector with schema extensions;

do $$
begin
  if not exists (
    select 1
    from pg_type as type
    join pg_namespace as namespace on namespace.oid = type.typnamespace
    where type.typname = 'vector'
      and namespace.nspname = 'extensions'
  ) then
    raise exception
      'pgvector must be installed in schema extensions before this migration can create drama_pills.embedding';
  end if;

  if not exists (select 1 from pg_roles where rolname = 'anon')
    or not exists (select 1 from pg_roles where rolname = 'authenticated')
    or not exists (select 1 from pg_roles where rolname = 'service_role') then
    raise exception
      'This migration expects the Supabase roles anon, authenticated, and service_role';
  end if;
end $$;

revoke all on schema private from public;
grant usage on schema private to service_role;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;
grant execute on function private.set_updated_at() to service_role;

create table if not exists public.entities (
  id text primary key,
  display_name text not null,
  aliases text[] not null default '{}',
  twitch_handles text[] not null default '{}',
  kick_handles text[] not null default '{}',
  yt_channel_ids text[] not null default '{}',
  x_handles text[] not null default '{}',
  cutout_png_url text,
  monogram text not null,
  tint text not null,
  channel_label text not null default '',
  is_test_data boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint entities_id_check check (id ~ '^[A-Za-z0-9_-]+$' and char_length(id) between 1 and 128),
  constraint entities_display_name_check check (char_length(btrim(display_name)) > 0),
  constraint entities_monogram_check check (char_length(monogram) between 1 and 4),
  constraint entities_tint_check check (
    tint in ('clay', 'periwinkle', 'sage', 'lilac', 'sand', 'mint', 'stone', 'fog', 'ash')
  )
);

create table if not exists public.drama_pills (
  id text primary key,
  slug text not null unique,
  title text not null,
  status_pill text not null,
  summary_md text not null default '',
  heat_score integer not null default 0,
  embedding extensions.vector(1536),
  last_activity_at timestamptz not null,
  dek text not null default '',
  heat_label text not null default '',
  started_at timestamptz not null,
  is_test_data boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint drama_pills_id_check check (id ~ '^[A-Za-z0-9_-]+$' and char_length(id) between 1 and 128),
  constraint drama_pills_slug_check check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) <= 160),
  constraint drama_pills_title_check check (char_length(btrim(title)) > 0),
  constraint drama_pills_status_pill_check check (
    status_pill in ('NEW_DRAMA', 'NEW_RESPONSE', 'NEW_VIDEO', 'COOLING', 'ARCHIVED')
  ),
  constraint drama_pills_heat_score_check check (heat_score >= 0 and heat_score <= 100)
);

create table if not exists public.drama_pill_entities (
  pill_id text not null references public.drama_pills (id) on delete restrict,
  entity_id text not null references public.entities (id) on delete restrict,
  position smallint not null default 0,
  is_test_data boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  primary key (pill_id, entity_id),
  constraint drama_pill_entities_position_check check (position >= 0)
);

create table if not exists public.clips (
  id text primary key,
  source_platform text not null,
  source_vod_id text not null,
  vod_offset_sec integer not null,
  cdn_mp4_url_16x9 text not null,
  cdn_mp4_url_9x16 text not null,
  transcript_json jsonb not null default '{"text":"","words":[]}'::jsonb,
  thumbnail_url text,
  duration_sec integer not null default 0,
  caption_text text not null default '',
  caption_keyword text,
  original_private boolean not null default false,
  pill_id text references public.drama_pills (id) on delete restrict,
  entity_id text references public.entities (id) on delete restrict,
  title text not null,
  is_live boolean not null default false,
  is_test_data boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint clips_id_check check (id ~ '^[A-Za-z0-9_-]+$' and char_length(id) between 1 and 128),
  constraint clips_source_platform_check check (source_platform in ('twitch', 'kick', 'youtube')),
  constraint clips_vod_offset_sec_check check (vod_offset_sec >= 0),
  constraint clips_duration_sec_check check (duration_sec >= 0),
  constraint clips_title_check check (char_length(btrim(title)) > 0)
);

create table if not exists public.articles (
  id text primary key,
  pill_id text not null references public.drama_pills (id) on delete restrict,
  slug text not null unique,
  title text not null,
  mdx_content text not null default '',
  hero_image_url text,
  fact_check_status text not null default 'pending',
  published_at timestamptz,
  dek text not null default '',
  byline text not null default 'Receipts Desk',
  read_minutes integer not null default 1,
  highlight text,
  corrections_url text,
  corrections_note text,
  is_test_data boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint articles_id_check check (id ~ '^[A-Za-z0-9_-]+$' and char_length(id) between 1 and 128),
  constraint articles_slug_check check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) <= 160),
  constraint articles_title_check check (char_length(btrim(title)) > 0),
  constraint articles_fact_check_status_check check (
    fact_check_status in ('approved', 'pending', 'rejected', 'needs_review')
  ),
  constraint articles_read_minutes_check check (read_minutes between 1 and 240)
);

create table if not exists public.timeline_events (
  id text primary key,
  pill_id text not null references public.drama_pills (id) on delete restrict,
  event_type text not null,
  occurred_at timestamptz not null,
  headline text not null,
  summary text not null default '',
  clip_id text references public.clips (id) on delete restrict,
  article_id text references public.articles (id) on delete restrict,
  is_test_data boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint timeline_events_id_check check (id ~ '^[A-Za-z0-9_-]+$' and char_length(id) between 1 and 128),
  constraint timeline_events_event_type_check check (
    event_type in ('SPARK', 'RESPONSE', 'CLIP', 'ARTICLE')
  ),
  constraint timeline_events_headline_check check (char_length(btrim(headline)) > 0)
);

create index if not exists entities_aliases_gin_idx
  on public.entities using gin (aliases);

create index if not exists drama_pills_heat_activity_idx
  on public.drama_pills (heat_score desc, last_activity_at desc);

create index if not exists drama_pills_status_pill_idx
  on public.drama_pills (status_pill);

create index if not exists drama_pills_embedding_hnsw_idx
  on public.drama_pills using hnsw (embedding extensions.vector_cosine_ops)
  where embedding is not null;

create index if not exists drama_pill_entities_entity_id_idx
  on public.drama_pill_entities (entity_id);

create index if not exists drama_pill_entities_position_idx
  on public.drama_pill_entities (pill_id, position);

create index if not exists clips_pill_id_idx
  on public.clips (pill_id)
  where pill_id is not null;

create index if not exists clips_entity_id_idx
  on public.clips (entity_id)
  where entity_id is not null;

create index if not exists articles_pill_id_idx
  on public.articles (pill_id);

create index if not exists articles_approved_published_idx
  on public.articles (published_at desc)
  where fact_check_status = 'approved';

create index if not exists timeline_events_pill_occurred_idx
  on public.timeline_events (pill_id, occurred_at);

create index if not exists timeline_events_clip_id_idx
  on public.timeline_events (clip_id)
  where clip_id is not null;

create index if not exists timeline_events_article_id_idx
  on public.timeline_events (article_id)
  where article_id is not null;

drop trigger if exists entities_set_updated_at on public.entities;
create trigger entities_set_updated_at
before update on public.entities
for each row execute function private.set_updated_at();

drop trigger if exists drama_pills_set_updated_at on public.drama_pills;
create trigger drama_pills_set_updated_at
before update on public.drama_pills
for each row execute function private.set_updated_at();

drop trigger if exists clips_set_updated_at on public.clips;
create trigger clips_set_updated_at
before update on public.clips
for each row execute function private.set_updated_at();

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
before update on public.articles
for each row execute function private.set_updated_at();

drop trigger if exists timeline_events_set_updated_at on public.timeline_events;
create trigger timeline_events_set_updated_at
before update on public.timeline_events
for each row execute function private.set_updated_at();

alter table public.entities enable row level security;
alter table public.drama_pills enable row level security;
alter table public.drama_pill_entities enable row level security;
alter table public.clips enable row level security;
alter table public.articles enable row level security;
alter table public.timeline_events enable row level security;

-- Full rows on UPDATE so Realtime can deliver status and heat together.
alter table public.drama_pills replica identity full;

drop policy if exists entities_select_public on public.entities;
create policy entities_select_public
on public.entities
for select
to anon, authenticated
using (true);

drop policy if exists drama_pills_select_public on public.drama_pills;
create policy drama_pills_select_public
on public.drama_pills
for select
to anon, authenticated
using (true);

drop policy if exists drama_pill_entities_select_public on public.drama_pill_entities;
create policy drama_pill_entities_select_public
on public.drama_pill_entities
for select
to anon, authenticated
using (true);

drop policy if exists clips_select_public on public.clips;
create policy clips_select_public
on public.clips
for select
to anon, authenticated
using (true);

drop policy if exists timeline_events_select_public on public.timeline_events;
create policy timeline_events_select_public
on public.timeline_events
for select
to anon, authenticated
using (true);

drop policy if exists articles_select_approved on public.articles;
create policy articles_select_approved
on public.articles
for select
to anon, authenticated
using (fact_check_status = 'approved');

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema extensions to anon, authenticated, service_role;

grant select on
  public.entities,
  public.drama_pills,
  public.drama_pill_entities,
  public.clips,
  public.articles,
  public.timeline_events
to anon, authenticated;

revoke insert, update, delete, truncate on
  public.entities,
  public.drama_pills,
  public.drama_pill_entities,
  public.clips,
  public.articles,
  public.timeline_events
from anon, authenticated, public;

grant select, insert, update, delete on
  public.entities,
  public.drama_pills,
  public.drama_pill_entities,
  public.clips,
  public.articles,
  public.timeline_events
to service_role;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'drama_pills'
    ) then
      alter publication supabase_realtime add table public.drama_pills;
    end if;
  else
    raise notice 'supabase_realtime publication is missing; skipped Realtime for drama_pills';
  end if;
end $$;

comment on table public.entities is
  'Canonical creators. monogram and tint are the palette tokens the desk draws.';
comment on column public.entities.monogram is
  'One to four characters drawn on the matchup and video frames.';
comment on column public.entities.tint is
  'Palette token: clay, periwinkle, sage, lilac, sand, mint, stone, fog, ash.';
comment on column public.drama_pills.status_pill is
  'NEW_DRAMA, NEW_RESPONSE, NEW_VIDEO, COOLING, or ARCHIVED. NEW_VIDEO is the receipt badge.';
comment on column public.drama_pills.embedding is
  'pgvector(1536) for lore dedupe. The website list query does not need it.';
comment on column public.clips.duration_sec is
  'Length in seconds. The UI formats it as m:ss.';
comment on column public.clips.caption_text is
  'Burned-caption line drawn on the video frame.';
comment on column public.clips.caption_keyword is
  'Word inside caption_text drawn in the caption colour. Null when there is none.';
comment on column public.clips.original_private is
  'True when the source VOD was removed. Draws the Original private chip.';
comment on column public.clips.pill_id is
  'Optional hub link. Timeline events remain the order used by getClips(pillId).';
comment on column public.articles.fact_check_status is
  'Public reads require approved, in the query and in RLS.';
comment on column public.articles.corrections_url is
  'Destination for the Corrections link. The site falls back to /corrections.';
comment on column public.articles.corrections_note is
  'Optional note for the Corrections link. Not required to render the label.';

notify pgrst, 'reload schema';

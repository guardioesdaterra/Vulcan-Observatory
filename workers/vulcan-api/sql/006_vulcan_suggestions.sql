-- Suggested edits to a place page (public, moderated). Two kinds:
--   fields : { changes: { name?, kind?, city?, lat?, lon?, url?, description?, community: {...} } }  (only the fields that differ)
--   layout : { doc: <layout document> }  for the visual page scope page:lugar:<place id>
-- `base` is a snapshot of what the suggestion was made against, so the admin sees an exact before/after even if the page changed later.
-- Additive. RLS on, NO policies and NO privileges for anon/authenticated: only the Worker (service key) reads or writes.
create table if not exists public.vulcan_suggestions (
  id          uuid primary key default gen_random_uuid(),
  place_id    uuid not null references public.vulcan_places(id) on delete cascade,
  kind        text not null check (kind in ('fields', 'layout')),
  payload     jsonb not null,
  base        jsonb not null default '{}'::jsonb,
  note        text,
  contact     text,                                  -- private, shown only to admins
  ip_hash     text,                                  -- salted hash, for abuse limits only
  flags       text[] not null default '{}',          -- e.g. has_html
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at  timestamptz not null default now(),
  decided_by  text,
  decided_at  timestamptz,
  decision_note text,
  applied     jsonb
);
create index if not exists vulcan_suggestions_status_idx on public.vulcan_suggestions (status, created_at desc);
create index if not exists vulcan_suggestions_place_idx on public.vulcan_suggestions (place_id, status);
alter table public.vulcan_suggestions enable row level security;
revoke all on public.vulcan_suggestions from anon, authenticated;

-- Visual layouts: one canvas per scope ('hero:shell', 'hero:slide:<id>', later 'page:<kind>:<id>').
-- Each scope has its own draft, published document and numbered history, so every highlight is edited, published and restored independently.
-- Additive. RLS on, no policies: reads and writes go only through the Worker with the service key (no anon access).
create table if not exists public.vulcan_layouts (
  scope        text primary key check (scope ~ '^(hero:shell|hero:slide:[a-z0-9-]{1,40}|page:[a-z0-9_]{1,24}:[a-zA-Z0-9_-]{1,64})$'),
  draft        jsonb,
  draft_by     text,
  draft_at     timestamptz,
  base_version integer not null default 0,
  published    jsonb,
  published_by text,
  published_at timestamptz,
  version      integer not null default 0
);
alter table public.vulcan_layouts enable row level security;

create table if not exists public.vulcan_layout_versions (
  id      bigserial primary key,
  scope   text not null references public.vulcan_layouts(scope) on delete cascade,
  version integer not null,
  doc     jsonb not null,
  action  text not null check (action in ('publish', 'restore', 'unpublish')),
  by      text,
  at      timestamptz not null default now(),
  unique (scope, version)
);
create index if not exists vulcan_layout_versions_scope on public.vulcan_layout_versions (scope, version desc);
alter table public.vulcan_layout_versions enable row level security;

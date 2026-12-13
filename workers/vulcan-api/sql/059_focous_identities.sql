-- 059: FOCOUS identity registry. One row per Google account: public npub,
-- fediverse profile and the vault blob sealed in the browser (PBKDF2 +
-- AES-GCM). The server cannot open the vault and never sees an nsec.
-- Access only through the Worker (service_role); the public npub index is
-- served by the Worker without email or vault columns.
create table if not exists public.vulcan_focous_identities (
  email text primary key check (email = lower(email) and length(email) <= 200),
  npub text not null unique check (npub ~ '^npub1[023456789acdefghjklmnpqrstuvwxyz]{58}$'),
  pubkey text not null unique check (pubkey ~ '^[0-9a-f]{64}$'),
  vault jsonb not null,
  profile jsonb not null default '{}'::jsonb,
  person_slug text not null default '' check (person_slug ~ '^[a-z0-9-]{0,80}$'),
  updated_at timestamptz not null default now()
);
create index if not exists vulcan_focous_slug_idx on public.vulcan_focous_identities (person_slug) where person_slug <> '';
alter table public.vulcan_focous_identities enable row level security;
revoke all on public.vulcan_focous_identities from anon, authenticated;
grant all on public.vulcan_focous_identities to service_role;

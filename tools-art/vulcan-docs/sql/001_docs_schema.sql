-- ============================================================
-- Vulcão Docs — esquema aditivo (somente objetos novos)
-- Projeto Supabase do Vulcão (ljhlimqjhfmaooivsjvl). Nada existente é alterado.
-- Reverter com 099_rollback.sql (drop schema vulcao_docs cascade).
-- ============================================================

create schema if not exists vulcao_docs;

-- ---------- espaços ----------
create table if not exists vulcao_docs.spaces (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  visibility  text not null default 'private' check (visibility in ('private','public')),
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists vulcao_docs.members (
  space_id   uuid not null references vulcao_docs.spaces(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       text not null default 'editor' check (role in ('viewer','editor','admin')),
  created_at timestamptz not null default now(),
  primary key (space_id, user_id)
);

-- ---------- páginas (Docs) ----------
create table if not exists vulcao_docs.pages (
  id          uuid primary key default gen_random_uuid(),
  space_id    uuid not null references vulcao_docs.spaces(id) on delete cascade,
  parent_id   uuid references vulcao_docs.pages(id) on delete cascade,
  title       text not null default 'Sem título',
  icon        text,
  position    numeric not null default 0,
  content     jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  ydoc_state  bytea,               -- snapshot opcional do Yjs
  created_by  uuid references auth.users(id) on delete set null,
  updated_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index if not exists pages_tree_idx
  on vulcao_docs.pages (space_id, parent_id, position)
  where deleted_at is null;

create index if not exists pages_updated_idx
  on vulcao_docs.pages (space_id, updated_at desc)
  where deleted_at is null;

create table if not exists vulcao_docs.page_versions (
  id         uuid primary key default gen_random_uuid(),
  page_id    uuid not null references vulcao_docs.pages(id) on delete cascade,
  content    jsonb not null,
  title      text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists vulcao_docs.comments (
  id          uuid primary key default gen_random_uuid(),
  page_id     uuid not null references vulcao_docs.pages(id) on delete cascade,
  parent_id   uuid references vulcao_docs.comments(id) on delete cascade,
  author_id   uuid references auth.users(id) on delete set null,
  body        text not null,
  anchor      jsonb,               -- {from, to, quote}
  resolved_at timestamptz,
  created_at  timestamptz not null default now()
);

-- ---------- planilhas e apresentações (mesmo padrão; UI pendente) ----------
create table if not exists vulcao_docs.sheets (
  id         uuid primary key default gen_random_uuid(),
  space_id   uuid not null references vulcao_docs.spaces(id) on delete cascade,
  title      text not null default 'Planilha sem título',
  data       jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists vulcao_docs.decks (
  id         uuid primary key default gen_random_uuid(),
  space_id   uuid not null references vulcao_docs.spaces(id) on delete cascade,
  title      text not null default 'Apresentação sem título',
  data       jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ---------- RLS ----------
alter table vulcao_docs.spaces       enable row level security;
alter table vulcao_docs.members      enable row level security;
alter table vulcao_docs.pages        enable row level security;
alter table vulcao_docs.page_versions enable row level security;
alter table vulcao_docs.comments     enable row level security;
alter table vulcao_docs.sheets       enable row level security;
alter table vulcao_docs.decks        enable row level security;

-- helpers (security definer para evitar recursão de policy)
create or replace function vulcao_docs.can_read(p_space uuid)
returns boolean
language sql
stable
security definer
set search_path = vulcao_docs, public
as $$
  select exists (
    select 1 from vulcao_docs.members m
     where m.space_id = p_space and m.user_id = auth.uid()
  ) or exists (
    select 1 from vulcao_docs.spaces s
     where s.id = p_space and s.visibility = 'public'
  );
$$;

create or replace function vulcao_docs.can_write(p_space uuid)
returns boolean
language sql
stable
security definer
set search_path = vulcao_docs, public
as $$
  select exists (
    select 1 from vulcao_docs.members m
     where m.space_id = p_space
       and m.user_id = auth.uid()
       and m.role in ('editor','admin')
  );
$$;

revoke all on function vulcao_docs.can_read(uuid)  from public, anon;
revoke all on function vulcao_docs.can_write(uuid) from public, anon;
grant execute on function vulcao_docs.can_read(uuid)  to authenticated;
grant execute on function vulcao_docs.can_write(uuid) to authenticated;

-- spaces
create policy spaces_read on vulcao_docs.spaces
  for select to authenticated
  using (visibility = 'public' or vulcao_docs.can_read(id));

create policy spaces_write on vulcao_docs.spaces
  for all to authenticated
  using (vulcao_docs.can_write(id))
  with check (vulcao_docs.can_write(id));

-- members: cada pessoa vê os membros dos espaços em que está
create policy members_read on vulcao_docs.members
  for select to authenticated
  using (vulcao_docs.can_read(space_id));

create policy members_write on vulcao_docs.members
  for all to authenticated
  using (
    exists (select 1 from vulcao_docs.members me
             where me.space_id = members.space_id
               and me.user_id = auth.uid() and me.role = 'admin')
  )
  with check (
    exists (select 1 from vulcao_docs.members me
             where me.space_id = members.space_id
               and me.user_id = auth.uid() and me.role = 'admin')
  );

-- pages
create policy pages_read on vulcao_docs.pages
  for select to authenticated
  using (vulcao_docs.can_read(space_id));

create policy pages_insert on vulcao_docs.pages
  for insert to authenticated
  with check (vulcao_docs.can_write(space_id));

create policy pages_update on vulcao_docs.pages
  for update to authenticated
  using (vulcao_docs.can_write(space_id))
  with check (vulcao_docs.can_write(space_id));

create policy pages_delete on vulcao_docs.pages
  for delete to authenticated
  using (vulcao_docs.can_write(space_id));

-- versions / comments: leitura e escrita acompanham a página
create policy versions_read on vulcao_docs.page_versions
  for select to authenticated
  using (exists (select 1 from vulcao_docs.pages p
                  where p.id = page_id and vulcao_docs.can_read(p.space_id)));

create policy versions_insert on vulcao_docs.page_versions
  for insert to authenticated
  with check (exists (select 1 from vulcao_docs.pages p
                       where p.id = page_id and vulcao_docs.can_write(p.space_id)));

create policy comments_read on vulcao_docs.comments
  for select to authenticated
  using (exists (select 1 from vulcao_docs.pages p
                  where p.id = page_id and vulcao_docs.can_read(p.space_id)));

create policy comments_insert on vulcao_docs.comments
  for insert to authenticated
  with check (author_id = auth.uid()
    and exists (select 1 from vulcao_docs.pages p
                 where p.id = page_id and vulcao_docs.can_read(p.space_id)));

create policy comments_update on vulcao_docs.comments
  for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

-- sheets / decks
create policy sheets_read on vulcao_docs.sheets
  for select to authenticated using (vulcao_docs.can_read(space_id));
create policy sheets_write on vulcao_docs.sheets
  for all to authenticated
  using (vulcao_docs.can_write(space_id))
  with check (vulcao_docs.can_write(space_id));

create policy decks_read on vulcao_docs.decks
  for select to authenticated using (vulcao_docs.can_read(space_id));
create policy decks_write on vulcao_docs.decks
  for all to authenticated
  using (vulcao_docs.can_write(space_id))
  with check (vulcao_docs.can_write(space_id));

-- ---------- privilégios ----------
grant usage on schema vulcao_docs to authenticated;
grant select, insert, update, delete on all tables in schema vulcao_docs to authenticated;
revoke all on schema vulcao_docs from anon;
revoke all on all tables in schema vulcao_docs from anon;

-- Realtime: as tabelas abaixo entram na publicação para o cabeçalho/árvore
-- refletir mudanças entre abas. O texto em edição vai por broadcast Yjs
-- (canal privado docs:page:<id>), não por postgres_changes.
-- alter publication supabase_realtime add table vulcao_docs.pages;

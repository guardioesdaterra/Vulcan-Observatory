-- 038: cobertura colaborativa do evento de 12/12/2026. Qualquer pessoa envia foto (upload) ou
-- link de reel/post; nada aparece no site ate um admin aprovar. Dados minimos: credito de autor
-- (nome ou @, escolhido por quem envia), legenda, consentimento e e-mail de contato OPCIONAL
-- (so o admin ve, nunca sai na leitura publica). Sem telefone, sem IP, sem token.
-- Fotos: bucket publico 'vulcan-coverage' (Storage), caminho aleatorio. Acesso so pelo Worker (service_role).
create table if not exists public.vulcan_coverage (
  id uuid primary key default gen_random_uuid(),
  event text not null default 'evento-12-dez' check (event ~ '^[a-z0-9-]{1,40}$'),
  kind text not null check (kind in ('photo', 'reel', 'post')),
  link_url text check (link_url is null or link_url ~ '^https://'),
  media_path text,
  media_url text,
  mime text,
  bytes int,
  width int,
  height int,
  caption text check (caption is null or char_length(caption) <= 300),
  author text not null check (char_length(author) between 1 and 80),
  consent boolean not null check (consent = true),
  consent_at timestamptz not null default now(),
  contact_email text check (contact_email is null or char_length(contact_email) <= 120),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((kind = 'photo' and media_url is not null) or (kind <> 'photo' and link_url is not null))
);
create index if not exists vulcan_coverage_list_idx on public.vulcan_coverage (event, status, created_at desc);
alter table public.vulcan_coverage enable row level security;
revoke all on public.vulcan_coverage from anon, authenticated;
grant all on public.vulcan_coverage to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vulcan-coverage', 'vulcan-coverage', true, 3145728, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/webp','image/jpeg','image/png'];

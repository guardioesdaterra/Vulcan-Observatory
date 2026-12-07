-- 041: leitor coletivo de EIA e pareceres. Afirmacoes extraidas de documentos publicos, com a citacao literal e a pagina.
-- Qualquer pessoa envia uma afirmacao (kind=claim); nada aparece ate um admin aprovar. Respostas de empresa ou orgao
-- (kind=reply) so o admin cria, com link e data. O e-mail de contato e opcional e so o admin ve. Sem telefone, sem IP.
-- As afirmacoes iniciais (EIA Colossus vol. I e Informacao Tecnica 2/2026 do Ibama) ficam no repositorio (content/leitor.ts);
-- respostas a elas usam ref = id da afirmacao no repositorio.
create table if not exists public.vulcan_leitor_claims (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'claim' check (kind in ('claim', 'reply')),
  doc text not null check (doc ~ '^[a-z0-9-]{1,40}$'),
  page int check (page is null or page between 1 and 2000),
  quote text not null check (char_length(quote) between 1 and 700),
  claim text check (claim is null or char_length(claim) <= 300),
  who_says text check (who_says is null or char_length(who_says) <= 120),
  check_how text check (check_how is null or char_length(check_how) <= 300),
  check_url text check (check_url is null or check_url ~ '^https://'),
  ref text check (ref is null or ref ~ '^[A-Za-z0-9-]{1,60}$'),
  reply_by text check (reply_by is null or char_length(reply_by) <= 120),
  reply_url text check (reply_url is null or reply_url ~ '^https://'),
  reply_date date,
  claim_status text not null default 'open' check (claim_status in ('open', 'match', 'diverge')),
  author text check (author is null or char_length(author) <= 80),
  consent boolean not null default false,
  consent_at timestamptz,
  contact_email text check (contact_email is null or char_length(contact_email) <= 120),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (kind <> 'claim' or (page is not null and claim is not null and who_says is not null and check_how is not null)),
  check (kind <> 'reply' or (ref is not null and reply_by is not null and reply_url is not null and reply_date is not null))
);
create index if not exists vulcan_leitor_claims_list_idx on public.vulcan_leitor_claims (status, doc, created_at desc);
create index if not exists vulcan_leitor_claims_ref_idx on public.vulcan_leitor_claims (ref) where ref is not null;
alter table public.vulcan_leitor_claims enable row level security;
revoke all on public.vulcan_leitor_claims from anon, authenticated;
grant all on public.vulcan_leitor_claims to service_role;

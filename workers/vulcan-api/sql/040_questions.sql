-- 040: painel de perguntas sem resposta. Perguntas tecnicas feitas a orgaos (audiencia, requerimento, LAI, oficio),
-- com um destinatario por linha e o estado de cada resposta. O contador de dias sem resposta e calculado no navegador
-- a partir de asked_on (ou answered_on quando respondida): nada de contador guardado.
-- Cada pergunta exige data e link do documento (protocolo). Destinatarios sao orgaos, nunca pessoas. Sem telefone.
-- Acesso so pelo Worker (service_role); o publico le por GET /api/questions (somente published). Entra como rascunho.
create table if not exists public.vulcan_questions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  asked_on date not null,
  channel text not null default 'outro' check (channel in ('audiencia', 'requerimento', 'lai', 'oficio', 'outro')),
  question_pt text not null, question_en text,
  source_url text not null check (source_url ~ '^https://'),
  source_label text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vulcan_questions_idx on public.vulcan_questions (status, asked_on);
create table if not exists public.vulcan_question_recipients (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.vulcan_questions(id) on delete cascade,
  recipient text not null check (char_length(recipient) between 1 and 120),
  answer_status text not null default 'sem_resposta' check (answer_status in ('sem_resposta', 'parcial', 'respondida')),
  answered_on date,
  answer_url text check (answer_url is null or answer_url ~ '^https://'),
  note_pt text, note_en text,
  created_at timestamptz not null default now(),
  unique (question_id, recipient)
);
create index if not exists vulcan_question_recipients_q_idx on public.vulcan_question_recipients (question_id);
alter table public.vulcan_questions enable row level security;
alter table public.vulcan_question_recipients enable row level security;
revoke all on public.vulcan_questions, public.vulcan_question_recipients from anon, authenticated;
grant all on public.vulcan_questions, public.vulcan_question_recipients to service_role;

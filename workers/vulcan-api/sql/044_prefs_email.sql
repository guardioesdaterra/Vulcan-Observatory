-- 044: envio do boletim por e-mail. So envia para quem marcou o consentimento (email_consent) e nao se descadastrou.
-- unsub_token: segredo por pessoa para o link de descadastro (nunca devolvido por GET /api/me/prefs).
alter table public.vulcan_user_prefs
  add column if not exists email_consent boolean not null default false,
  add column if not exists consent_at timestamptz,
  add column if not exists unsub_token text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  add column if not exists last_weekly_at timestamptz,
  add column if not exists last_monthly_at timestamptz;
create unique index if not exists vulcan_user_prefs_unsub_idx on public.vulcan_user_prefs (unsub_token);

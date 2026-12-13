-- =====================================================================================
-- 010: Caravan Instagram post URLs as draft sources (user-supplied 2026-12-06) + new
-- first-name-only drafts from those posts. Instagram blocks anonymous access (post, embed
-- and search-index checks all failed), so these links are recorded as USER-SUPPLIED,
-- UNVERIFIED sources: identities per the editor's mapping. Photos must NOT be republished
-- (no consent); link and credit only. All rows stay pending for admin review.
-- =====================================================================================

-- Existing drafts gain the caravan post as a source.
update public.vulcan_people set
  sources = sources || '[{"system":"instagram","url":"https://www.instagram.com/p/Df2Z8AyGhtR/","license":"post publico (link enviado pelo editor; nao verificado - Instagram exige login)","collected_at":"2026-12-06"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' Caravana Climax: o editor indica esta pessoa na imagem 7 do post Df2Z8AyGhtR (post nao acessivel anonimamente; confirmacao visual pendente).',
  updated_at = now()
where slug in ('pamela-nogueira','nanci-ferreira','evila-dos-anjos');

update public.vulcan_people set
  sources = sources || '[{"system":"instagram","url":"https://www.instagram.com/p/Df5IeyImrn9/","license":"post publico (link enviado pelo editor; nao verificado - Instagram exige login)","collected_at":"2026-12-06"}]'::jsonb,
  review_note = coalesce(review_note,'') || ' Caravana Climax: o editor indica esta pessoa na imagem 16 do post Df5IeyImrn9 (post nao acessivel anonimamente; confirmacao visual pendente).',
  updated_at = now()
where slug in ('eloa-souza','tassio-lopes');

-- New first-name-only drafts from the posts (UNCONFIRMED - first names per the editor).
insert into public.vulcan_people (slug, display_name, bio_pt, roles, city, links, sources, status, origin, review_note) values
('padu-caravana', 'Padu', 'Indicado pelo editor como participante da caravana do Climax em Pocos de Caldas (imagem 7 do post). Apenas primeiro nome; identidade publica nao pesquisada.',
 array['participante'], null, '[]'::jsonb,
 '[{"system":"instagram","url":"https://www.instagram.com/p/Df2Z8AyGhtR/","license":"post publico (link enviado pelo editor; nao verificado)","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','UNCONFIRMED - primeiro nome apenas (regra: nao adivinhar identidade). Aguardar sobrenome/fonte do editor.'),
('rose-caravana', 'Rose', 'Indicada pelo editor como participante da caravana do Climax em Pocos de Caldas. Apenas primeiro nome.',
 array['participante'], null, '[]'::jsonb,
 '[{"system":"instagram","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post publico (link enviado pelo editor; nao verificado)","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','UNCONFIRMED - primeiro nome apenas. Aguardar sobrenome/fonte do editor.'),
('giulianne-caravana', 'Giulianne', 'Indicada pelo editor como participante da caravana do Climax em Pocos de Caldas. Apenas primeiro nome.',
 array['participante'], null, '[]'::jsonb,
 '[{"system":"instagram","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post publico (link enviado pelo editor; nao verificado)","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','UNCONFIRMED - primeiro nome apenas. Aguardar sobrenome/fonte do editor.'),
('fernanda-caravana', 'Fernanda', 'Indicada pelo editor como participante da caravana do Climax em Pocos de Caldas. Apenas primeiro nome.',
 array['participante'], null, '[]'::jsonb,
 '[{"system":"instagram","url":"https://www.instagram.com/p/Df64y_lEdZj/","license":"post publico (link enviado pelo editor; nao verificado)","collected_at":"2026-12-06"}]'::jsonb,
 'pending','admin','UNCONFIRMED - primeiro nome apenas. Aguardar sobrenome/fonte do editor.')
on conflict (slug) do nothing;

-- 050: verificacao do editor em 09/12/2026 para 8 lugares de Pocos de Caldas (sem renomear, sem unir).
-- Sete conferidos no Street View; o item osm-node-4599708890 (Cachoeira, -21.750179,-46.544510) e decisao do editor, sem cobertura de Street View.

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-3980043817"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'decisão do editor, sem cobertura de Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (decisão do editor, sem cobertura de Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (decisão do editor, sem cobertura de Street View).'
 where sources @> '[{"external_id":"osm-node-4599708890"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-7678270043"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-7678270203"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-7849803102"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-7773114793"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-4599707958"}]'::jsonb;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end) || jsonb_build_object('editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Verificado pelo editor em 09/12/2026 (Street View).'
 where sources @> '[{"external_id":"osm-node-7678270025"}]'::jsonb;

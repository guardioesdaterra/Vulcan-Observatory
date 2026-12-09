-- 051: continuacao da 050. Aprova as duas linhas que ficaram pending e cria as tres que nao existiam, ja aprovadas e verificadas pelo editor (09/12/2026, Street View).
update public.vulcan_places set status = 'approved'
 where (sources @> '[{"external_id":"osm-node-7773114793"}]'::jsonb or sources @> '[{"external_id":"osm-node-7678270203"}]'::jsonb)
   and verified = true and status <> 'approved';

insert into public.vulcan_places (import_key, kind, name, city, scope, lat, lon, tags, sources, status, audit, origin, verified, reviewed_by, reviewed_at, review_note)
select 'osm:node/3980043817', 'outro', 'Alvorada Palace Hotel', 'Poços de Caldas', 'plateau', -21.7842911, -46.5670692,
  '{"tourism":"hotel","editor_verified":{"by":"editor","at":"2026-12-09","basis":"Street View"}}'::jsonb,
  '[{"system":"OpenStreetMap","external_id":"osm-node-3980043817","url":"https://www.openstreetmap.org/node/3980043817","license":"ODbL","collected_at":"2026-12-08"},{"system":"admin","license":"Verificado pelo editor em 09/12/2026 (Street View)"}]'::jsonb,
  'approved', 'reviewed', 'admin', true, 'editor', '2026-12-09T12:00:00Z', 'Verificado pelo editor em 09/12/2026 (Street View).'
 where not exists (select 1 from public.vulcan_places where sources @> '[{"external_id":"osm-node-3980043817"}]'::jsonb or import_key = 'osm:node/3980043817');

insert into public.vulcan_places (import_key, kind, name, city, scope, lat, lon, tags, sources, status, audit, origin, verified, reviewed_by, reviewed_at, review_note)
select 'osm:node/7849803102', 'ponto_turistico', 'Árvore da Amizade', 'Poços de Caldas', 'plateau', -21.7863088, -46.5706529,
  '{"tourism":"attraction","editor_verified":{"by":"editor","at":"2026-12-09","basis":"Street View"}}'::jsonb,
  '[{"system":"OpenStreetMap","external_id":"osm-node-7849803102","url":"https://www.openstreetmap.org/node/7849803102","license":"ODbL","collected_at":"2026-12-08"},{"system":"admin","license":"Verificado pelo editor em 09/12/2026 (Street View)"}]'::jsonb,
  'approved', 'reviewed', 'admin', true, 'editor', '2026-12-09T12:00:00Z', 'Verificado pelo editor em 09/12/2026 (Street View).'
 where not exists (select 1 from public.vulcan_places where sources @> '[{"external_id":"osm-node-7849803102"}]'::jsonb or import_key = 'osm:node/7849803102');

insert into public.vulcan_places (import_key, kind, name, city, scope, lat, lon, tags, sources, status, audit, origin, verified, reviewed_by, reviewed_at, review_note)
select 'osm:node/4599707958', 'ponto_turistico', 'Cachoeira', 'Poços de Caldas', 'plateau', -21.7565004, -46.5431792,
  '{"tourism":"attraction","waterway":"waterfall","editor_verified":{"by":"editor","at":"2026-12-09","basis":"Street View"}}'::jsonb,
  '[{"system":"OpenStreetMap","external_id":"osm-node-4599707958","url":"https://www.openstreetmap.org/node/4599707958","license":"ODbL","collected_at":"2026-12-08"},{"system":"admin","license":"Verificado pelo editor em 09/12/2026 (Street View)"}]'::jsonb,
  'approved', 'reviewed', 'admin', true, 'editor', '2026-12-09T12:00:00Z', 'Verificado pelo editor em 09/12/2026 (Street View).'
 where not exists (select 1 from public.vulcan_places where sources @> '[{"external_id":"osm-node-4599707958"}]'::jsonb or import_key = 'osm:node/4599707958');

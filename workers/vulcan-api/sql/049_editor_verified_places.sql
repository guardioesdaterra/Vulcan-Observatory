-- 049: verificacao do editor em 09/12/2026 (conferido no Street View).
-- 1) Bandeiras (OSM way/837192907) e o Teleferico do Cristo: renomeia, guarda "Bandeiras" como nome alternativo,
--    marca verificado e junta o candidato do Google Maps "Teleferico" (a 14 m) em vez de duplicar.
-- 2) Ruinas da Primeira Usina Hidroeletrica (OSM node/7678270042), no Maps "Ruinas Cascata das Antas": entra como ponto turistico aprovado e verificado.
-- Sem foto de terceiros: nenhuma foto livre mostra as ruinas.
update public.vulcan_places set
  name = 'Teleférico do Cristo',
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end)
         || jsonb_build_object('aliases', jsonb_build_array('Bandeiras'), 'editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(
    jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)'),
    jsonb_build_object('system', 'Google Maps', 'url', 'https://www.google.com/maps/search/?api=1&query=Tel%C3%A9ferico&query_place_id=ChIJz0kEwu3cyZQRkw1_9YEzkd0', 'collected_at', '2026-12-08')),
  verified = true, audit = 'reviewed', status = 'approved', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Bandeiras no OSM e o Teleférico do Cristo. Conferido pelo editor no Street View em 09/12/2026. Candidato do Maps "Teleférico" (14 m) unido a este lugar.'
 where sources @> '[{"external_id":"osm-way-837192907"}]'::jsonb;

insert into public.vulcan_gmaps_decisions (place_id, decision, vulcan_place_id, decided_by)
select 'ChIJz0kEwu3cyZQRkw1_9YEzkd0', 'approved', p.id, 'editor'
  from public.vulcan_places p where p.sources @> '[{"external_id":"osm-way-837192907"}]'::jsonb limit 1
on conflict (place_id) do nothing;

update public.vulcan_places set
  tags = (case when jsonb_typeof(tags) = 'object' then tags else '{}'::jsonb end)
         || jsonb_build_object('aliases', jsonb_build_array('Ruínas Cascata das Antas'), 'editor_verified', jsonb_build_object('by', 'editor', 'at', '2026-12-09', 'basis', 'Street View')),
  sources = sources || jsonb_build_array(jsonb_build_object('system', 'admin', 'license', 'Verificado pelo editor em 09/12/2026 (Street View)')),
  verified = true, audit = 'reviewed', status = 'approved', reviewed_by = 'editor', reviewed_at = '2026-12-09T12:00:00Z',
  review_note = 'Conferido pelo editor no Street View em 09/12/2026. No Google Maps aparece como "Ruínas Cascata das Antas".'
 where sources @> '[{"external_id":"osm-node-7678270042"}]'::jsonb or import_key = 'osm:node/7678270042';

insert into public.vulcan_places (import_key, kind, name, city, scope, lat, lon, tags, sources, status, audit, origin, verified, reviewed_by, reviewed_at, review_note)
select 'osm:node/7678270042', 'ponto_turistico', 'Ruínas da Primeira Usina Hidroelétrica de Poços de Caldas', 'Poços de Caldas', 'plateau', -21.7654517, -46.6060447,
  '{"aliases":["Ruínas Cascata das Antas"],"historic":"ruins","editor_verified":{"by":"editor","at":"2026-12-09","basis":"Street View"}}'::jsonb,
  '[{"system":"OpenStreetMap","external_id":"osm-node-7678270042","url":"https://www.openstreetmap.org/node/7678270042","license":"ODbL","collected_at":"2026-12-08"},{"system":"admin","license":"Verificado pelo editor em 09/12/2026 (Street View)"}]'::jsonb,
  'approved', 'reviewed', 'admin', true, 'editor', '2026-12-09T12:00:00Z',
  'Conferido pelo editor no Street View em 09/12/2026. No Google Maps aparece como "Ruínas Cascata das Antas". Sem foto livre das ruínas ainda.'
 where not exists (select 1 from public.vulcan_places where sources @> '[{"external_id":"osm-node-7678270042"}]'::jsonb or import_key = 'osm:node/7678270042');

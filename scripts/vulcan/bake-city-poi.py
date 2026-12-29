#!/usr/bin/env python3
"""Pontos de interesse por cidade, direto do OpenStreetMap (Overpass).

Por que: a base editorial (public/data/entities.json) tem 1 ponto em Caldas e 43 em Pocos,
entao o modo cidade de Caldas abria vazio. Aqui os pontos vem do OSM, com o id do elemento
em cada um, e a pagina mostra o nome e nada mais.

Fonte: OpenStreetMap, ODbL. Cada arquivo guarda a consulta e a data da coleta.

Uso: python3 scripts/vulcan/bake-city-poi.py [slug ...]
Saida: public/data/vulcan/poi/<slug>.json
"""
import datetime, json, math, os, sys, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public', 'data', 'vulcan', 'poi')
RADIUS_KM = 4.0
ENDPOINT = 'https://overpass-api.de/api/interpreter'
CACHE = '/tmp/vulcan-poi-osm.json'

# Ponto central de cada cidade = no "place" do OSM (o mesmo que content/city-ring.ts usa).
CITIES = [
    ('pocos-de-caldas', -21.7900318, -46.5647928), ('aguas-da-prata', -21.9464285, -46.7192121),
    ('caldas', -21.923611, -46.386111), ('andradas', -22.0693412, -46.5707584),
    ('ibitiura-de-minas', -22.060833, -46.439722), ('santa-rita-de-caldas', -22.028889, -46.336944),
    ('sao-joao-da-boa-vista', -21.969399, -46.799116), ('bandeira-do-sul', -21.728056, -46.385555),
    ('divinolandia', -21.6604584, -46.7371151), ('santo-antonio-do-jardim', -22.1158536, -46.6839541),
    ('botelhos', -21.6494125, -46.3955093), ('sao-sebastiao-da-grama', -21.7118854, -46.8284162),
    ('vargem-grande-do-sul', -21.8310636, -46.893303),
]

QUERY = """[out:json][timeout:100];
(
  node["tourism"][~"^(name|wikidata)$"~"."]({b});
  way["tourism"]["name"]({b});
  node["historic"]["name"]({b});
  way["historic"]["name"]({b});
  node["amenity"~"^(place_of_worship|museum|theatre|townhall|library|marketplace|arts_centre|community_centre|university)$"]["name"]({b});
  way["amenity"~"^(place_of_worship|museum|theatre|townhall|library|marketplace|arts_centre|community_centre|university)$"]["name"]({b});
  node["natural"~"^(spring|peak)$"]["name"]({b});
  node["leisure"~"^(park|garden)$"]["name"]({b});
);
out center tags;"""

# Remoções pedidas pelo dono do projeto: ids do OSM que nunca podem virar rótulo, nem
# depois de uma nova coleta. Ver poi-exclude.json ao lado deste script.
EXCLUDE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'poi-exclude.json')


def load_excluded():
    if not os.path.exists(EXCLUDE_FILE):
        return set()
    with open(EXCLUDE_FILE, encoding='utf-8') as fh:
        doc = json.load(fh)
    return {row['osm'] for row in doc.get('exclude', []) if row.get('osm')}


EXCLUDED = load_excluded()

# Turismo que é serviço, não ponto de referência. Hotel entra, mas com peso baixo: em Caldas
# não há outra coisa nomeada no OSM.
SKIP_TOURISM = {'guest_house', 'apartment', 'hostel', 'motel', 'chalet', 'camp_site',
                'caravan_site', 'information', 'artwork', 'picnic_site', 'alpine_hut'}

# Peso do rotulo: o que define a cidade aparece primeiro, o que e servico fica no fim.
TOURISM_RANK = {'attraction': 100, 'museum': 95, 'viewpoint': 90, 'gallery': 85,
                'theme_park': 80, 'zoo': 80, 'artwork': 40, 'hotel': 30}
HISTORIC_RANK = {'monument': 92, 'memorial': 70, 'ruins': 88, 'archaeological_site': 90,
                 'castle': 90, 'church': 85, 'chapel': 70, 'wayside_cross': 40, 'yes': 60}
AMENITY_RANK = {'museum': 95, 'theatre': 88, 'townhall': 80, 'library': 78, 'marketplace': 70,
                'arts_centre': 72, 'place_of_worship': 84, 'university': 60, 'community_centre': 45}
NATURAL_RANK = {'spring': 86, 'peak': 80}
LEISURE_RANK = {'park': 60, 'garden': 55}


def kind_and_rank(tags):
    t = tags.get('tourism')
    if t and t not in SKIP_TOURISM:
        return 'ponto_turistico', TOURISM_RANK.get(t, 55)
    h = tags.get('historic')
    if h:
        return 'patrimonio', HISTORIC_RANK.get(h, 60)
    a = tags.get('amenity')
    if a:
        kind = 'espaco_cultural' if a in ('museum', 'theatre', 'library', 'arts_centre') else 'ponto_turistico'
        return kind, AMENITY_RANK.get(a, 50)
    n = tags.get('natural')
    if n:
        return ('nascente' if n == 'spring' else 'ponto_turistico'), NATURAL_RANK.get(n, 50)
    l = tags.get('leisure')
    if l:
        return 'ponto_turistico', LEISURE_RANK.get(l, 40)
    return None, 0


def fetch(bbox):
    if os.path.exists(CACHE):
        return json.load(open(CACHE))
    body = urllib.parse.urlencode({'data': QUERY.format(b=bbox)}).encode()
    req = urllib.request.Request(ENDPOINT, data=body, headers={'User-Agent': 'vulcan-observatory/1.0 (vulcao.org)'})
    d = json.load(urllib.request.urlopen(req, timeout=180))
    json.dump(d, open(CACHE, 'w'))
    return d


def km(lat1, lon1, lat2, lon2):
    return math.hypot((lat2 - lat1) * 110.57, (lon2 - lon1) * 111.32 * math.cos(math.radians(lat1)))


def main(argv):
    want = set(argv) if argv else {c[0] for c in CITIES}
    lats = [c[1] for c in CITIES]
    lons = [c[2] for c in CITIES]
    pad = RADIUS_KM / 100.0
    bbox = '%.5f,%.5f,%.5f,%.5f' % (min(lats) - pad, min(lons) - pad, max(lats) + pad, max(lons) + pad)
    data = fetch(bbox)
    os.makedirs(OUT, exist_ok=True)
    stamp = datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00', 'Z')
    for slug, lat, lon in CITIES:
        if slug not in want:
            continue
        pts = []
        for e in data['elements']:
            tags = e.get('tags') or {}
            name = (tags.get('name') or '').strip()
            if not name:
                continue
            if '%s/%s' % (e['type'], e['id']) in EXCLUDED:
                continue
            if 'lat' in e:
                plat, plon = e['lat'], e['lon']
            elif 'center' in e:
                plat, plon = e['center']['lat'], e['center']['lon']
            else:
                continue
            d = km(lat, lon, plat, plon)
            if d > RADIUS_KM:
                continue
            kind, rank = kind_and_rank(tags)
            if not kind:
                continue
            pts.append({'name': name, 'type': kind, 'lat': round(plat, 6), 'lon': round(plon, 6),
                        'osm': '%s/%s' % (e['type'], e['id']), 'km': round(d, 2), 'rank': rank})
        pts.sort(key=lambda p: (-p['rank'], p['km'], p['name']))
        # Um rotulo por nome: "Igreja Matriz" nao pode aparecer duas vezes no mesmo quadro.
        seen, uniq = set(), []
        for p in pts:
            k = p['name'].lower()
            if k in seen:
                continue
            seen.add(k)
            uniq.append(p)
        feats = [{'type': 'Feature',
                  'properties': {k: p[k] for k in ('name', 'type', 'osm', 'rank')},
                  'geometry': {'type': 'Point', 'coordinates': [p['lon'], p['lat']]}} for p in uniq]
        doc = {
            'generated_at': stamp,
            'slug': slug,
            'seat': {'lat': lat, 'lon': lon},
            'radius_km': RADIUS_KM,
            'count': len(feats),
            'source': {'name': 'OpenStreetMap', 'url': 'https://www.openstreetmap.org/copyright',
                       'license': 'ODbL 1.0', 'via': 'Overpass API', 'collected_at': stamp},
            'features': feats,
        }
        with open(os.path.join(OUT, slug + '.json'), 'w') as f:
            json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
        print(slug, len(feats))


if __name__ == '__main__':
    main(sys.argv[1:])

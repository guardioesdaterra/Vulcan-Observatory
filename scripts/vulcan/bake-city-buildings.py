#!/usr/bin/env python3
"""Gera a pegada 3D de cada cidade a partir do Microsoft GlobalMLBuildingFootprints.

Por que: o OpenStreetMap tem pouquissimo predio mapeado nas treze cidades (520 num raio de
2,5 km em Pocos de Caldas), entao a "reconstrucao" com OSM fica quase vazia. A base da
Microsoft cobre o Brasil inteiro e e aberta (CDLA Permissive 2.0).

Altura: a base NAO traz altura (height = -1). A altura aqui e ESTIMADA pela area da pegada e
sai marcada como estimada (h_src: "est"), nunca como dado medido.

Uso: python3 scripts/vulcan/bake-city-buildings.py [slug ...]
Saida: public/data/vulcan/<slug>.json  (carregado sob demanda, uma cidade por vez)
"""
import gzip, json, math, os, sys, urllib.request, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public', 'data', 'vulcan')
LINKS = '/tmp/microsoft-building-links.csv'
LINKS_URL = 'https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv'
RADIUS_KM = 4.0

CITIES = [
    ('pocos-de-caldas', -21.7900318, -46.5647928), ('aguas-da-prata', -21.9464285, -46.7192121),
    ('caldas', -21.923611, -46.386111), ('andradas', -22.0693412, -46.5707584),
    ('ibitiura-de-minas', -22.060833, -46.439722), ('santa-rita-de-caldas', -22.028889, -46.336944),
    ('sao-joao-da-boa-vista', -21.969399, -46.799116), ('bandeira-do-sul', -21.728056, -46.385555),
    ('divinolandia', -21.6604584, -46.7371151), ('santo-antonio-do-jardim', -22.1158536, -46.6839541),
    ('botelhos', -21.6494125, -46.3955093), ('sao-sebastiao-da-grama', -21.7118854, -46.8284162),
    ('vargem-grande-do-sul', -21.8310636, -46.893303),
]


def tile(lat, lon, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def quadkey(x, y, z):
    q = ''
    for i in range(z, 0, -1):
        d = 0
        m = 1 << (i - 1)
        if x & m:
            d += 1
        if y & m:
            d += 2
        q += str(d)
    return q


def km(lat1, lon1, lat2, lon2):
    dx = (lon2 - lon1) * 111.32 * math.cos(math.radians((lat1 + lat2) / 2))
    dy = (lat2 - lat1) * 110.57
    return math.hypot(dx, dy)


def area_m2(ring):
    # area planar em metros (suficiente para estimar andares)
    if len(ring) < 3:
        return 0.0
    lat0 = ring[0][1]
    kx = 111320 * math.cos(math.radians(lat0))
    ky = 110570
    s = 0.0
    for i in range(len(ring)):
        x1, y1 = ring[i][0] * kx, ring[i][1] * ky
        x2, y2 = ring[(i + 1) % len(ring)][0] * kx, ring[(i + 1) % len(ring)][1] * ky
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def simplify(ring, tol):
    # Douglas-Peucker: a pegada da Microsoft vem com muitos vertices colineares.
    def dp(pts):
        if len(pts) < 3:
            return pts
        (x1, y1), (x2, y2) = pts[0], pts[-1]
        dmax, idx = 0.0, 0
        for i in range(1, len(pts) - 1):
            x0, y0 = pts[i]
            num = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1)
            den = math.hypot(y2 - y1, x2 - x1) or 1e-12
            d = num / den
            if d > dmax:
                dmax, idx = d, i
        if dmax > tol:
            return dp(pts[:idx + 1])[:-1] + dp(pts[idx:])
        return [pts[0], pts[-1]]
    pts = list(ring)
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]           # anel fechado: DP precisa de pontas diferentes
    out = dp(pts)
    if len(out) < 3:
        return list(ring)
    out.append(out[0])
    return out


def estimated_height(a):
    if a <= 0:
        return 3.0
    floors = max(1, min(12, round(math.log2(max(a, 40) / 60) + 1.6)))
    return round(3.0 + 3.0 * (floors - 1), 1)


def load_links():
    if not os.path.exists(LINKS):
        urllib.request.urlretrieve(LINKS_URL, LINKS)
    import csv
    with open(LINKS) as f:
        return list(csv.DictReader(f))


def main(slugs):
    links = load_links()
    by_qk = {}
    for r in links:
        by_qk.setdefault(r['QuadKey'], []).append(r['Url'])
    os.makedirs(OUT, exist_ok=True)
    for slug, lat, lon in CITIES:
        if slugs and slug not in slugs:
            continue
        keys = set()
        # A base e publicada em tiles z9 (~75 km): uma cidade de 6 km de raio cabe em 1-4 tiles.
        for dx in (-0.08, 0.0, 0.08):
            for dy in (-0.08, 0.0, 0.08):
                x, y = tile(lat + dy, lon + dx, 9)
                keys.add(quadkey(x, y, 9))
        feats = []
        for k in keys:
            for url in by_qk.get(k, []):
                try:
                    raw = urllib.request.urlopen(url, timeout=120)
                except Exception as e:
                    print('  falhou', url, e)
                    continue
                for line in gzip.open(raw, 'rt'):
                    try:
                        d = json.loads(line)
                    except Exception:
                        continue
                    g = d.get('geometry') or {}
                    t, c = g.get('type'), g.get('coordinates')
                    ring = c[0] if t == 'Polygon' else (c[0][0] if t == 'MultiPolygon' else None)
                    if not ring or len(ring) < 4:
                        continue
                    if km(lat, lon, ring[0][1], ring[0][0]) > RADIUS_KM:
                        continue
                    a = area_m2(ring)
                    if a < 25:          # barracao de fundo de quintal nao vira volume na cena
                        continue
                    h = estimated_height(a)
                    simple = simplify(ring, 0.000015)  # ~1,5 m: mantem a forma, corta o ruido
                    if len(simple) < 4:
                        continue
                    feats.append({
                        'type': 'Feature',
                        'properties': {'h': h},
                        'geometry': {'type': 'Polygon', 'coordinates': [[[round(p[0], 5), round(p[1], 5)] for p in simple]]},
                    })
        doc = {
            'generated_at': datetime.datetime.utcnow().isoformat() + 'Z',
            'slug': slug,
            'seat': {'lat': lat, 'lon': lon},
            'radius_km': RADIUS_KM,
            'count': len(feats),
            'source': {
                'name': 'Microsoft GlobalMLBuildingFootprints',
                'url': 'https://github.com/microsoft/GlobalMLBuildingFootprints',
                'license': 'CDLA Permissive 2.0',
                'collected_at': datetime.datetime.utcnow().isoformat() + 'Z',
            },
            'height_note': 'Altura estimada pela area da pegada; a base nao publica altura.',
            'features': feats,
        }
        path = os.path.join(OUT, slug + '.json')
        with open(path, 'w') as f:
            json.dump(doc, f, separators=(',', ':'))
        print(slug, len(feats), 'predios', round(os.path.getsize(path) / 1024), 'KB')


if __name__ == '__main__':
    main(sys.argv[1:])

#!/usr/bin/env python3
"""Enxuga a pegada 3D de cada cidade para o que a pagina desenha.

Os arquivos de public/data/vulcan/<slug>.json vem de bake-city-buildings.py com 4 km de raio
e propriedades que a pagina nao usa. Aqui o recorte cai para 2,5 km (o modo cidade mostra no
maximo ~4 km de largura), as coordenadas vao a 5 casas (~1 m) e cada predio ganha o centroide
(cx, cy) e a altura (h) como propriedades, para a pagina filtrar o quadro sem varrer aneis.

Uso: python3 scripts/vulcan/slim-city-buildings.py [slug ...]
Saida: public/data/vulcan/bld/<slug>.json
"""
import datetime, json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'public', 'data', 'vulcan')
OUT = os.path.join(SRC, 'bld')
RADIUS_KM = 2.5
SEATS = {
    'pocos-de-caldas': (-21.7900318, -46.5647928), 'aguas-da-prata': (-21.9464285, -46.7192121),
    'caldas': (-21.923611, -46.386111), 'andradas': (-22.0693412, -46.5707584),
    'ibitiura-de-minas': (-22.060833, -46.439722), 'santa-rita-de-caldas': (-22.028889, -46.336944),
    'sao-joao-da-boa-vista': (-21.969399, -46.799116), 'bandeira-do-sul': (-21.728056, -46.385555),
    'divinolandia': (-21.6604584, -46.7371151), 'santo-antonio-do-jardim': (-22.1158536, -46.6839541),
    'botelhos': (-21.6494125, -46.3955093), 'sao-sebastiao-da-grama': (-21.7118854, -46.8284162),
    'vargem-grande-do-sul': (-21.8310636, -46.893303),
}


def km(lat1, lon1, lat2, lon2):
    return math.hypot((lat2 - lat1) * 110.57, (lon2 - lon1) * 111.32 * math.cos(math.radians(lat1)))


def main(argv):
    want = set(argv) if argv else set(SEATS)
    os.makedirs(OUT, exist_ok=True)
    for slug, (lat, lon) in SEATS.items():
        if slug not in want:
            continue
        path = os.path.join(SRC, slug + '.json')
        if not os.path.exists(path):
            print('faltando', slug)
            continue
        doc = json.load(open(path))
        feats = []
        for f in doc['features']:
            g = f['geometry']
            if not g or g.get('type') != 'Polygon':
                continue
            ring = g['coordinates'][0]
            if not ring:
                continue
            sx = sum(p[0] for p in ring) / len(ring)
            sy = sum(p[1] for p in ring) / len(ring)
            if km(lat, lon, sy, sx) > RADIUS_KM:
                continue
            # Fora do nucleo urbano a base da Microsoft tem galpao e galinheiro solto: pegada
            # menor que 30 m2 vira ruido branco no meio do pasto.
            area = 0.0
            kx = 111320.0 * math.cos(math.radians(sy))
            ky = 110570.0
            for i in range(len(ring)):
                x1, y1 = ring[i]
                x2, y2 = ring[(i + 1) % len(ring)]
                area += (x1 * kx) * (y2 * ky) - (x2 * kx) * (y1 * ky)
            if abs(area) / 2.0 < 30:
                continue
            h = f['properties'].get('h') or 6
            feats.append({'type': 'Feature',
                          'properties': {'h': round(float(h), 1), 'cx': round(sx, 5), 'cy': round(sy, 5)},
                          'geometry': {'type': 'Polygon',
                                       'coordinates': [[[round(p[0], 5), round(p[1], 5)] for p in ring]]}})
        # Mancha urbana: celula de ~165 m com menos de 6 pegadas e quintal, galpao ou pasto com
        # um telhado; o nucleo da cidade tem dezenas por celula. Se o filtro derrubar quase tudo
        # (vila espalhada), fica sem filtro.
        CELL = 0.0015
        cell = {}
        for f in feats:
            k = (round(f['properties']['cy'] / CELL), round(f['properties']['cx'] / CELL))
            cell[k] = cell.get(k, 0) + 1
        dense = [f for f in feats if cell[(round(f['properties']['cy'] / CELL), round(f['properties']['cx'] / CELL))] >= 6]
        if len(dense) >= 0.4 * len(feats):
            feats = dense
        out = {
            'generated_at': datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00', 'Z'),
            'slug': slug,
            'seat': {'lat': lat, 'lon': lon},
            'radius_km': RADIUS_KM,
            'count': len(feats),
            'source': doc.get('source'),
            'height_note': doc.get('height_note'),
            'features': feats,
        }
        dest = os.path.join(OUT, slug + '.json')
        with open(dest, 'w') as fh:
            json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
        print('%-24s %6d  %6.2f MB' % (slug, len(feats), os.path.getsize(dest) / 1e6))


if __name__ == '__main__':
    main(sys.argv[1:])

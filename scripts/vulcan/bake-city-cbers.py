#!/usr/bin/env python3
"""Recorte CBERS-4A/WPM 2 m (INPE) por cidade, em tiles XYZ z14-z16.

Licença verificada na própria coleção do INPE (STAC data.inpe.br/bdc/stac/v1):
CB4A-WPM-PCA-FUSED-1 declara "Creative-Commons-Attribution-4.0-International".
Crédito: "CBERS-4A/WPM © INPE (CC BY 4.0)".

As cenas são COG de ~3,6 GB servidos com Range: leio só a janela da cidade.

Uso: python3 scripts/vulcan/bake-city-cbers.py pocos-de-caldas [outra...]
Saída: public/data/vulcan/s2c/<slug>/<z>/<x>/<y>.jpg
"""
import json, math, os, sys, urllib.request
import numpy as np
import rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
from PIL import Image

OUT = '/workspace/Vulcan-Observatory/public/data/vulcan/s2c'
STAC = 'https://data.inpe.br/bdc/stac/v1/search'
COLL = 'CB4A-WPM-PCA-FUSED-1'
RADIUS_KM = 2.0
MINZ, MAXZ = 14, 16
CITIES = {
    'pocos-de-caldas': (-21.7878, -46.5619), 'aguas-da-prata': (-21.9319, -46.7178),
    'caldas': (-21.9167, -46.3833), 'andradas': (-22.0711, -46.5703),
    'ibitiura-de-minas': (-22.0514, -46.4586), 'santa-rita-de-caldas': (-22.0289, -46.3311),
    'sao-joao-da-boa-vista': (-21.9697, -46.7939), 'bandeira-do-sul': (-21.7278, -46.3858),
    'divinolandia': (-21.6614, -46.7392), 'santo-antonio-do-jardim': (-22.1158, -46.68),
    'botelhos': (-21.6424, -46.3937), 'sao-sebastiao-da-grama': (-21.7108, -46.8208),
    'vargem-grande-do-sul': (-21.8319, -46.8939),
}


def search(lat, lon):
    dlat = RADIUS_KM / 110.57
    dlon = RADIUS_KM / (111.32 * math.cos(math.radians(lat)))
    body = {"collections": [COLL], "bbox": [lon - dlon, lat - dlat, lon + dlon, lat + dlat],
            "datetime": "2025-06-01T00:00:00Z/2026-12-29T00:00:00Z", "limit": 20}
    req = urllib.request.Request(STAC, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=90))
    return d.get('features', [])


def deg2num(lat, lon, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def num2deg(x, y, z):
    n = 2 ** z
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))), x / n * 360 - 180


def bake(slug):
    lat, lon = CITIES[slug]
    feats = search(lat, lon)
    if not feats:
        print(slug, 'sem cena'); return
    feats.sort(key=lambda f: f['properties'].get('datetime', ''), reverse=True)
    print(slug, [f['id'] for f in feats[:3]], flush=True)
    dlat = RADIUS_KM / 110.57
    dlon = RADIUS_KM / (111.32 * math.cos(math.radians(lat)))
    bbox = (lon - dlon, lat - dlat, lon + dlon, lat + dlat)
    arr = None
    tr = crs = None
    used = []
    def probe(f):
        with rasterio.open(f['assets']['tci']['href']) as s:
            b = transform_bounds('EPSG:4326', s.crs, *bbox)
            w = from_bounds(*b, transform=s.transform)
            w = rasterio.windows.Window(round(w.col_off), round(w.row_off), round(w.width), round(w.height))
            a = s.read(window=w, out_shape=(3, 200, 200), resampling=rasterio.enums.Resampling.average)
            return float((a == 0).all(axis=0).mean())
    scored = sorted(((probe(f), f) for f in feats[:5]), key=lambda t: t[0])
    print(' cobertura', [(round(sc, 2), f['id'][-18:]) for sc, f in scored], flush=True)
    feats = [f for sc, f in scored]
    for f in feats[:3]:
        href = f['assets']['tci']['href']
        more = None
        with rasterio.open(href) as s:
            b = transform_bounds('EPSG:4326', s.crs, *bbox)
            w = from_bounds(*b, transform=s.transform)
            w = rasterio.windows.Window(round(w.col_off), round(w.row_off), round(w.width), round(w.height))
            if arr is None:
                arr = s.read(window=w)
                tr = rasterio.windows.transform(w, s.transform)
                crs = s.crs
            else:
                if s.crs != crs or w.width != arr.shape[2] or w.height != arr.shape[1]:
                    continue
                more = s.read(window=w)
        need = (arr == 0).all(axis=0)
        if need.any() and more is not None:
            arr[:, need] = more[:, need]
        used.append(f['id'])
        print(' cena', f['id'], 'vazio %.0f%%' % (100 * float((arr == 0).all(axis=0).mean())), flush=True)
        if not (arr == 0).all(axis=0).any():
            break
    print(' janela', arr.shape, flush=True)
    arr = np.clip(arr, 1, 255)
    img = Image.fromarray(np.transpose(arr, (1, 2, 0)))
    h, wd = arr.shape[1], arr.shape[2]
    left, top = tr.c, tr.f
    lon0, lat0, lon1, lat1 = transform_bounds(crs, 'EPSG:4326', left, top + h * tr.e, left + wd * tr.a, top)
    total = 0
    for z in range(MINZ, MAXZ + 1):
        x0, y0 = deg2num(lat1, lon0, z)
        x1, y1 = deg2num(lat0, lon1, z)
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                tlat1, tlon0 = num2deg(x, y, z)
                tlat0, tlon1 = num2deg(x + 1, y + 1, z)
                fx0 = (tlon0 - lon0) / (lon1 - lon0); fx1 = (tlon1 - lon0) / (lon1 - lon0)
                fy0 = (lat1 - tlat1) / (lat1 - lat0); fy1 = (lat1 - tlat0) / (lat1 - lat0)
                fx0c, fx1c = max(0.0, fx0), min(1.0, fx1)
                fy0c, fy1c = max(0.0, fy0), min(1.0, fy1)
                if fx1c <= fx0c or fy1c <= fy0c:
                    continue
                box = (int(fx0c * wd), int(fy0c * h), int(fx1c * wd), int(fy1c * h))
                if box[2] - box[0] < 1 or box[3] - box[1] < 1:
                    continue
                crop = img.crop(box).resize((256, 256), Image.LANCZOS)
                canvas = Image.new('RGB', (256, 256), (0, 0, 0))
                ox = int((fx0c - fx0) / (fx1 - fx0) * 256) if fx1 > fx0 else 0
                oy = int((fy0c - fy0) / (fy1 - fy0) * 256) if fy1 > fy0 else 0
                canvas.paste(crop, (ox, oy))
                d = os.path.join(OUT, slug, str(z), str(x))
                os.makedirs(d, exist_ok=True)
                canvas.save(os.path.join(d, f'{y}.jpg'), quality=84, optimize=True)
                total += 1
    meta = {'slug': slug, 'scene': used, 'datetime': feats[0]['properties'].get('datetime'), 'crs': str(crs),
            'radius_km': RADIUS_KM, 'resolution_m': 2, 'tiles': total, 'minzoom': MINZ, 'maxzoom': MAXZ,
            'bbox': [lon0, lat0, lon1, lat1],
            'source': {'name': 'CBERS-4A/WPM PCA fused (INPE, Brazil Data Cube)', 'collection': COLL,
                       'href': 'https://data.inpe.br/bdc/stac/v1/collections/' + COLL, 'license': 'CC BY 4.0'}}
    json.dump(meta, open(os.path.join(OUT, slug, 'meta.json'), 'w'), indent=1)
    print(' tiles', total, flush=True)


if __name__ == '__main__':
    for slug in (sys.argv[1:] or ['pocos-de-caldas']):
        bake(slug)

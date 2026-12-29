#!/usr/bin/env python3
"""Mosaico Sentinel-2 L2A em cor natural, a partir do asset `visual` (TCI).

Por que o asset `visual`: o TCI do Copernicus ja vem balanceado em cor natural.
Empilhar B02/B03/B04 com alongamento por percentil deixa a imagem esverdeada
(aprendido na pratica aqui). O `visual` e o mesmo produto que o Sentinel Hub
serve como "true colour".

Grade: UTM da primeira cena, 20 m, norte para o sul (transform e < 0). O mosaico
antigo foi escrito com as linhas ao contrario (e > 0) e por isso os tiles saiam
deslocados e com faixas coloridas.

Uso: python3 scripts/vulcan/build-s2-visual.py [--half-km 45] [--res 20] [--scenes 12]
Saida: /workspace/s2/mosaic-visual.tif (uint8 RGB, 3 bandas) + resumo no stdout.
"""
import argparse, json, math, os, sys, urllib.request
import numpy as np
import rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
from rasterio.enums import Resampling

OUT = '/workspace/s2'
CENTER = (-21.867, -46.572)
STAC = 'https://earth-search.aws.element84.com/v1/search'
# 0 = fora da cena. Sem ele o mosaico conta como "coberto" o que esta fora da cena e
# grava preto no lugar (foi o que deixou a imagem quase toda preta na primeira versao).
BAD = {0, 1, 2, 3, 8, 9, 10, 11}


def search(bbox, start='2026-01-01T00:00:00Z', end='2026-12-29T00:00:00Z', cloud=15, limit=40):
    body = {"collections": ["sentinel-2-l2a"], "bbox": bbox,
            "datetime": f"{start}/{end}", "limit": limit,
            "query": {"eo:cloud_cover": {"lt": cloud}}}
    req = urllib.request.Request(STAC, data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=90))
    return sorted(d['features'], key=lambda f: f['properties'].get('eo:cloud_cover', 100))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--half-km', type=float, default=45)
    ap.add_argument('--res', type=float, default=20)
    ap.add_argument('--scenes', type=int, default=12)
    ap.add_argument('--out', default='mosaic-visual.tif')
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    lat, lon = CENTER
    dlat = a.half_km / 110.57
    dlon = a.half_km / (111.32 * math.cos(math.radians(lat)))
    bbox = [lon - dlon, lat - dlat, lon + dlon, lat + dlat]
    feats = search(bbox)[: a.scenes]
    print('cenas', len(feats), flush=True)
    for f in feats:
        print('  ', f['id'], f['properties'].get('eo:cloud_cover'), flush=True)
    if not feats:
        sys.exit('nenhuma cena')

    with rasterio.open(feats[0]['assets']['visual']['href']) as src:
        crs = src.crs
    left, bottom, right, top = transform_bounds('EPSG:4326', crs, *bbox)
    width = int((right - left) / a.res)
    height = int((top - bottom) / a.res)
    mosaic_tr = rasterio.transform.from_origin(left, top, a.res, a.res)
    print('mosaico', width, 'x', height, crs, 'e=', mosaic_tr.e, flush=True)

    acc = np.zeros((3, height, width), dtype=np.uint8)
    filled = np.zeros((height, width), dtype=bool)

    for f in feats:
        assets = f['assets']
        try:
            with rasterio.open(assets['scl']['href']) as s:
                scl = s.read(1, window=from_bounds(left, bottom, right, top, s.transform),
                             out_shape=(height, width), resampling=Resampling.nearest)
            good = ~np.isin(scl, list(BAD))
            del scl
        except Exception as e:
            print('scl falhou', f['id'], repr(e)[:120], flush=True)
            continue
        need = good & (~filled)
        if need.sum() < 1000:
            print('nada a preencher', f['id'], flush=True)
            continue
        try:
            with rasterio.open(assets['visual']['href']) as v:
                arr = v.read(window=from_bounds(left, bottom, right, top, v.transform),
                             out_shape=(3, height, width), resampling=Resampling.bilinear)
        except Exception as e:
            print('visual falhou', f['id'], repr(e)[:120], flush=True)
            continue
        # pixel valido = dentro da cena (alguma banda != 0) e SCL bom
        inside = arr.max(axis=0) > 0
        need = need & inside
        if need.sum() < 1000:
            print('nada a preencher (fora da cena)', f['id'], flush=True)
            continue
        for i in range(3):
            acc[i][need] = arr[i][need]
        filled |= need
        print('ok', f['id'], 'coberto %.1f%%' % (100 * filled.mean()), flush=True)
        if filled.mean() > 0.9995:
            break

    path = os.path.join(OUT, a.out)
    with rasterio.open(path, 'w', driver='GTiff', height=height, width=width, count=3,
                       dtype='uint8', crs=crs, transform=mosaic_tr,
                       compress='deflate', tiled=True) as dst:
        dst.write(acc)
    print('salvo', path, 'cobertura %.2f%%' % (100 * filled.mean()), flush=True)
    with rasterio.open(path) as s:
        print('check', s.crs, s.width, s.height, s.transform.e, flush=True)


if __name__ == '__main__':
    main()

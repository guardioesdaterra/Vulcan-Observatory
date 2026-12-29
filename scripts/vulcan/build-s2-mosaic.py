#!/usr/bin/env python3
"""Mosaico Sentinel-2 L2A próprio, sem intermediário: cenas cruas do Copernicus
(bucket aberto sentinel-cogs na AWS), máscara de nuvem pela banda SCL, e um
GeoTIFF RGB de 10 m pronto para virar tiles.

Licença: cenas Copernicus Sentinel-2 são abertas, uso comercial incluído, com o
crédito "Contains modified Copernicus Sentinel data 2026". Nada de mosaico de
terceiro (o da EOX é CC BY-NC-SA a partir de 2018, não serve).

Estratégia: preencher por "melhor pixel" — as cenas entram em ordem de menor
cobertura de nuvem e só completam o que ainda está vazio. Memória fica em um
mosaico só, não em uma pilha de cenas.

Uso: python3 scripts/vulcan/build-s2-mosaic.py [--half-km 40] [--scenes 10]
Saída: /workspace/s2/mosaic-utm.tif e um resumo no stdout.
"""
import argparse, json, math, os, sys, urllib.request
import numpy as np
import rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling

OUT = '/workspace/s2'
CENTER = (-21.867, -46.572)
STAC = 'https://earth-search.aws.element84.com/v1/search'
# SCL: 1 saturado, 2 escuro, 3 sombra, 8/9/10 nuvem, 11 neve. O resto vale.
BAD = {1, 2, 3, 8, 9, 10, 11}


def search(bbox, start='2026-01-01T00:00:00Z', end='2026-12-29T00:00:00Z', cloud=12, limit=40):
    body = {"collections": ["sentinel-2-l2a"], "bbox": bbox, "datetime": f"{start}/{end}", "limit": limit,
            "query": {"eo:cloud_cover": {"lt": cloud}}}
    req = urllib.request.Request(STAC, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=90))
    feats = sorted(d['features'], key=lambda f: f['properties'].get('eo:cloud_cover', 100))
    return feats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--half-km", type=float, default=25)
    ap.add_argument('--scenes', type=int, default=10)
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    lat, lon = CENTER
    dlat = a.half_km / 110.57
    dlon = a.half_km / (111.32 * math.cos(math.radians(lat)))
    bbox = [lon - dlon, lat - dlat, lon + dlon, lat + dlat]
    feats = search(bbox)[: a.scenes]
    print('cenas', len(feats), [f['id'] for f in feats], flush=True)
    if not feats:
        sys.exit('nenhuma cena')

    # grade do mosaico: usa o CRS da primeira cena, 10 m
    first = feats[0]['assets']['red']['href']
    with rasterio.open(first) as src:
        crs = src.crs
        transform = src.transform
        res = 10.0
        # bounds do bbox em UTM
        from rasterio.warp import transform_bounds
        left, bottom, right, top = transform_bounds('EPSG:4326', crs, *bbox)
        width = int((right - left) / res)
        height = int((top - bottom) / res)
        mosaic_tr = rasterio.transform.from_origin(left, top, res, res)
    print('mosaico', width, 'x', height, crs, flush=True)

    acc = np.zeros((3, height, width), dtype=np.uint16)
    filled = np.zeros((height, width), dtype=bool)

    for f in feats:
        assets = f['assets']
        try:
            scl_src = rasterio.open(assets['scl']['href'])
            scl = scl_src.read(1, window=from_bounds(left, bottom, right, top, scl_src.transform),
                               out_shape=(height, width), resampling=Resampling.nearest)
            good = ~np.isin(scl, list(BAD))
            del scl
        except Exception as e:
            print('scl falhou', f['id'], e, flush=True)
            continue
        need = good & (~filled)
        if not need.any():
            print('nada a preencher', f['id'], flush=True)
            continue
        try:
            stack = []
            for band in ('red', 'green', 'blue'):
                with rasterio.open(assets[band]['href']) as b:
                    arr = b.read(1, window=from_bounds(left, bottom, right, top, b.transform),
                                 out_shape=(height, width), resampling=Resampling.bilinear)
                stack.append(arr)
        except Exception as e:
            print('banda falhou', f['id'], e, flush=True)
            continue
        for i, arr in enumerate(stack):
            acc[i][need] = arr[need]
        filled |= need
        print('ok', f['id'], 'coberto %.1f%%' % (100 * filled.mean()), flush=True)
        if filled.mean() > 0.995:
            break

    with rasterio.open(os.path.join(OUT, 'mosaic-utm.tif'), 'w', driver='GTiff', height=height, width=width,
                       count=3, dtype='uint16', crs=crs, transform=mosaic_tr, compress='deflate', tiled=True) as dst:
        dst.write(acc)
    print('salvo', os.path.join(OUT, 'mosaic-utm.tif'), 'cobertura %.2f%%' % (100 * filled.mean()), flush=True)


if __name__ == '__main__':
    main()

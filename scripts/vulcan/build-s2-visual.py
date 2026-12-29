#!/usr/bin/env python3
"""Mosaico Sentinel-2 L2A em cor natural, a partir do asset `visual` (TCI).

Por que o asset `visual`: o TCI do Copernicus ja vem balanceado em cor natural.
Empilhar B02/B03/B04 com alongamento por percentil deixa a imagem esverdeada
(aprendido na pratica aqui). O `visual` e o mesmo produto que o Sentinel Hub
serve como "true colour".

Grade: UTM da primeira cena, 20 m, norte para o sul (transform e < 0). O mosaico
antigo foi escrito com as linhas ao contrario (e > 0) e por isso os tiles saiam
deslocados e com faixas coloridas.

Emenda entre cenas (2026-12-29): montar o mosaico com cenas de datas diferentes
deixa uma emenda reta visivel, e no lado da cena mais hazy a cidade some. Por
isso `--date`: todas as cenas de UMA data, mesma atmosfera e mesmo sol, e a
emenda entre tiles praticamente nao aparece. Use `--cache` para poder retomar a
montagem quando a leitura das cenas nao couber numa execucao.

Uso: python3 scripts/vulcan/build-s2-visual.py [--half-km 45] [--res 20] [--scenes 12]
       python3 scripts/vulcan/build-s2-visual.py --date 2026-12-26 --cache /workspace/s2/cache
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


def search(bbox, start='2026-01-01T00:00:00Z', end='2026-12-29T00:00:00Z', cloud=15, limit=200):
    body = {"collections": ["sentinel-2-l2a"], "bbox": bbox,
            "datetime": f"{start}/{end}", "limit": limit,
            "query": {"eo:cloud_cover": {"lt": cloud}}}
    req = urllib.request.Request(STAC, data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=90))
    return sorted(d['features'], key=lambda f: f['properties'].get('eo:cloud_cover', 100))


def scene_arrays(f, left, bottom, right, top, res, cache_dir):
    """RGB da cena recortado na INTERSECAO com a grade do mosaico, mais a mascara
    de pixel bom (SCL + dentro da cena), e o deslocamento (ox, oy) em pixels onde
    esse recorte entra no mosaico.

    Antes esta funcao lia `from_bounds(grade inteira)` e reamostrava para
    `out_shape=(altura, largura)` do mosaico. Quando a cena nao cobre a grade
    inteira, o recorte valido (menor que a grade) era esticado para preencher
    tudo: a imagem saia borrada em faixas diagonais e as cidades apareciam
    quilometros fora do lugar (Caldas, 2026-12-29). Agora cada cena entra no
    tamanho real e na posicao real, sem esticar.

    O cache guarda a cena ja lida: a montagem pode ser retomada em outra execucao
    quando a leitura das cenas passa do tempo de uma.
    """
    sid = f['id']
    if cache_dir:
        cp = os.path.join(cache_dir, sid + '.npz')
        if os.path.exists(cp):
            z = np.load(cp)
            return z['rgb'], z['good'], int(z['ox']), int(z['oy'])
    assets = f['assets']
    with rasterio.open(assets['visual']['href']) as v:
        vb = v.bounds
        l = max(left, vb.left)
        r = min(right, vb.right)
        b = max(bottom, vb.bottom)
        t = min(top, vb.top)
        if r - l < res or t - b < res:
            raise RuntimeError('cena fora da grade')
        ox = int(round((l - left) / res))
        oy = int(round((top - t) / res))
        w = max(1, int(round((r - l) / res)))
        h = max(1, int(round((t - b) / res)))
        arr = v.read(window=from_bounds(l, b, r, t, v.transform),
                     out_shape=(3, h, w), resampling=Resampling.bilinear)
    with rasterio.open(assets['scl']['href']) as s:
        scl = s.read(1, window=from_bounds(l, b, r, t, s.transform),
                     out_shape=(h, w), resampling=Resampling.nearest)
    good = ~np.isin(scl, list(BAD))
    del scl
    good &= arr.max(axis=0) > 0
    if cache_dir:
        os.makedirs(cache_dir, exist_ok=True)
        np.savez_compressed(os.path.join(cache_dir, sid + '.npz'),
                            rgb=arr.astype(np.uint8), good=good,
                            ox=np.int32(ox), oy=np.int32(oy))
    return arr, good, ox, oy


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--half-km', type=float, default=45)
    ap.add_argument('--res', type=float, default=20)
    ap.add_argument('--scenes', type=int, default=12)
    ap.add_argument('--out', default='mosaic-visual.tif')
    ap.add_argument('--date', default='', help='monta so com as cenas desta data (YYYY-MM-DD)')
    ap.add_argument('--cloud', type=float, default=15)
    ap.add_argument('--cache', default='', help='diretorio de cache por cena; permite retomar')
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    lat, lon = CENTER
    dlat = a.half_km / 110.57
    dlon = a.half_km / (111.32 * math.cos(math.radians(lat)))
    bbox = [lon - dlon, lat - dlat, lon + dlon, lat + dlat]
    feats = search(bbox, cloud=a.cloud)
    if a.date:
        # uma data ou varias, em ordem de preferencia: as cenas da primeira data
        # preenchem tudo o que cobrem e as seguintes so tapam os buracos que
        # sobram (nuvem fina, borda de faixa), sem emenda visivel no meio.
        order = [d.strip() for d in a.date.split(',') if d.strip()]
        feats = [f for f in feats if f['properties'].get('datetime', '')[:10] in order]
        feats.sort(key=lambda f: (order.index(f['properties'].get('datetime', '')[:10]),
                                  f['properties'].get('eo:cloud_cover', 100)))
    feats = feats[: a.scenes]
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
        try:
            arr, good, ox, oy = scene_arrays(f, left, bottom, right, top, a.res, a.cache)
        except Exception as e:
            print('cena falhou', f['id'], repr(e)[:160], flush=True)
            continue
        h, w = good.shape
        x0, y0 = max(ox, 0), max(oy, 0)
        x1, y1 = min(ox + w, width), min(oy + h, height)
        if x1 <= x0 or y1 <= y0:
            print('fora da grade', f['id'], flush=True)
            continue
        gy0, gx0 = y0 - oy, x0 - ox
        sub_good = good[gy0:gy0 + (y1 - y0), gx0:gx0 + (x1 - x0)]
        need = sub_good & (~filled[y0:y1, x0:x1])
        if need.sum() < 1000:
            print('nada a preencher', f['id'], flush=True)
            continue
        for i in range(3):
            dst = acc[i][y0:y1, x0:x1]
            dst[need] = arr[i][gy0:gy0 + (y1 - y0), gx0:gx0 + (x1 - x0)][need]
            acc[i][y0:y1, x0:x1] = dst
        filled[y0:y1, x0:x1] |= need
        print('   recorte', f['id'], 'em px x=%d y=%d %dx%d' % (x0, y0, x1 - x0, y1 - y0), flush=True)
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

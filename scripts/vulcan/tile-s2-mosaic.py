#!/usr/bin/env python3
"""Vira o mosaico Sentinel-2 em tiles XYZ (z10..z14) para drapear no terreno.

Tile raster drapeia no terreno do MapLibre; uma fonte `image` (uma imagem só com
quatro cantos) NÃO drapeia — fica uma placa flutuando. Por isso os tiles.

Uso: python3 scripts/vulcan/tile-s2-mosaic.py [--minz 10] [--maxz 14]
Saída: public/data/vulcan/s2/<z>/<x>/<y>.jpg
"""
import argparse, math, os
import numpy as np
import rasterio
from rasterio.warp import calculate_default_transform, reproject, Resampling
from rasterio.enums import Resampling as R
from PIL import Image

SRC = '/workspace/s2/mosaic-utm.tif'
OUT = '/workspace/Vulcan-Observatory/public/data/vulcan/s2'


def deg2num(lat, lon, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    lat_r = math.radians(lat)
    y = int((1 - math.log(math.tan(lat_r) + 1 / math.cos(lat_r)) / math.pi) / 2 * n)
    return x, y


def num2deg(x, y, z):
    n = 2 ** z
    lon = x / n * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
    return lat, lon


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--minz', type=int, default=10)
    ap.add_argument('--maxz', type=int, default=14)
    a = ap.parse_args()
    with rasterio.open(SRC) as src:
        tr, w, h = calculate_default_transform(src.crs, 'EPSG:3857', src.width, src.height, *src.bounds, resolution=20)
        rgb = np.zeros((h, w, 3), dtype=np.uint8)
        for i in range(3):
            tmp = np.zeros((h, w), dtype=np.uint16)
            reproject(source=rasterio.band(src, i + 1), destination=tmp, src_transform=src.transform, src_crs=src.crs,
                      dst_transform=tr, dst_crs='EPSG:3857', resampling=Resampling.bilinear)
            v = tmp[::7, ::7]; v = v[v > 0]
            lo, hi = np.percentile(v, 2), np.percentile(v, 98)
            rgb[..., i] = np.clip((tmp.astype(np.float32) - lo) / (hi - lo + 1e-6) * 255, 0, 255).astype(np.uint8)
            del tmp
    # limites geográficos do mosaico
    left, top = tr.c, tr.f
    right, bottom = left + w * tr.a, top + h * tr.e
    # 3857 -> lon/lat
    def to_lonlat(x, y):
        lon = x / 20037508.34 * 180
        lat = y / 20037508.34 * 180
        lat = 180 / math.pi * (2 * math.atan(math.exp(lat * math.pi / 180)) - math.pi / 2)
        return lon, lat
    lon0, lat0 = to_lonlat(left, bottom)
    lon1, lat1 = to_lonlat(right, top)
    print('bbox', round(lon0, 4), round(lat0, 4), round(lon1, 4), round(lat1, 4))

    img = Image.fromarray(rgb)
    total = 0
    for z in range(a.minz, a.maxz + 1):
        x0, y0 = deg2num(lat1, lon0, z)
        x1, y1 = deg2num(lat0, lon1, z)
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                tlat1, tlon0 = num2deg(x, y, z)
                tlat0, tlon1 = num2deg(x + 1, y + 1, z)
                # recorte da imagem que cai neste tile
                fx0 = (tlon0 - lon0) / (lon1 - lon0); fx1 = (tlon1 - lon0) / (lon1 - lon0)
                fy0 = (lat1 - tlat1) / (lat1 - lat0); fy1 = (lat1 - tlat0) / (lat1 - lat0)
                fx0c, fx1c = max(0.0, fx0), min(1.0, fx1)
                fy0c, fy1c = max(0.0, fy0), min(1.0, fy1)
                if fx1c <= fx0c or fy1c <= fy0c:
                    continue
                box = (int(fx0c * w), int(fy0c * h), int(fx1c * w), int(fy1c * h))
                if box[2] - box[0] < 1 or box[3] - box[1] < 1:
                    continue
                crop = img.crop(box).resize((256, 256), Image.LANCZOS)
                # tile parcial: poe no lugar certo do canvas de 256
                canvas = Image.new('RGB', (256, 256), (0, 0, 0))
                ox = int((fx0c - fx0) / (fx1 - fx0) * 256) if fx1 > fx0 else 0
                oy = int((fy0c - fy0) / (fy1 - fy0) * 256) if fy1 > fy0 else 0
                canvas.paste(crop, (ox, oy))
                d = os.path.join(OUT, str(z), str(x))
                os.makedirs(d, exist_ok=True)
                canvas.save(os.path.join(d, f'{y}.jpg'), quality=82, optimize=True)
                total += 1
        print('z', z, 'ok', flush=True)
    print('tiles', total)


if __name__ == '__main__':
    main()

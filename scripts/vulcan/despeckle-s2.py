#!/usr/bin/env python3
"""Tira os pixels brancos isolados ("sparkle") do mosaico Sentinel-2.

Sao pixels saturados ou restos de nuvem fina que o SCL nao marcou. Um pixel
brilhante que destoa dos vizinhos e trocado pela mediana 3x3.

Uso: python3 scripts/vulcan/despeckle-s2.py [--thr 190] [--file /workspace/s2/mosaic-visual.tif]
"""
import argparse
import numpy as np
import rasterio


def minf(a, win=3):
    """Minimo win x win sem scipy, incremental (nao empilha copias: memoria)."""
    h, w = a.shape
    r = win // 2
    pad = np.pad(a, r, mode='edge')
    out = pad[r:r + h, r:r + w].copy()
    for dy in range(win):
        for dx in range(win):
            np.minimum(out, pad[dy:dy + h, dx:dx + w], out=out)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file', default='/workspace/s2/mosaic-visual.tif')
    ap.add_argument('--thr', type=int, default=190)
    ap.add_argument('--window', type=int, default=3)
    a = ap.parse_args()
    with rasterio.open(a.file) as s:
        arr = s.read().astype(np.float32)
        meta = s.meta
    lum = arr.mean(axis=0)
    bright = lum > a.thr
    print('pixels brilhantes', int(bright.sum()))
    fix_total = 0
    for i in range(3):
        dark = minf(arr[i], a.window)
        fix = bright & (arr[i] - dark > 45)
        arr[i][fix] = dark[fix]
        fix_total += int(fix.sum())
        del dark, fix
    print('corrigidos (soma das bandas)', fix_total)
    out = np.clip(arr, 0, 255).astype(np.uint8)
    meta.update(dtype='uint8', count=3)
    with rasterio.open(a.file, 'w', **meta) as d:
        d.write(out)
    print('salvo', a.file)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Casa a tonalidade do mosaico largo (60 m) com o fino (20 m).

Os dois mosaicos saem de cenas diferentes (o largo de 2026-12-26, o fino de
2026-11-16 + 2026-09-27) e a diferenca de brilho aparece como uma emenda reta no
mapa. Aqui a razao e medida por mediana de canal na area de sobreposicao e
gravada no proprio GeoTIFF largo, entao o MapLibre nao precisa de ajuste.

Uso: python3 scripts/vulcan/match-s2-tone.py
"""
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling

FINE = '/workspace/s2/mosaic-visual-harmonised.tif'
WIDE = '/workspace/s2/mosaic-wide.tif'


def main():
    with rasterio.open(WIDE) as w:
        W = w.read().astype(np.float32)
        tr, crs, meta = w.transform, w.crs, w.meta
    F = np.zeros_like(W)
    with rasterio.open(FINE) as f:
        for i in range(3):
            reproject(source=rasterio.band(f, i + 1), destination=F[i], src_transform=f.transform,
                      src_crs=f.crs, dst_transform=tr, dst_crs=crs, resampling=Resampling.bilinear)
    m = (F.min(axis=0) > 8) & (W.min(axis=0) > 8)
    if m.sum() < 1000:
        raise SystemExit('sobreposicao pequena demais')
    gains = []
    for i in range(3):
        gains.append(float(np.percentile(F[i][m], 50) / max(1e-6, np.percentile(W[i][m], 50))))
    print('ganhos', [round(g, 3) for g in gains], 'px', int(m.sum()))
    out = np.clip(W * np.array(gains, dtype=np.float32)[:, None, None], 0, 255).astype(np.uint8)
    meta.update(dtype='uint8', count=3)
    with rasterio.open(WIDE, 'w', **meta) as d:
        d.write(out)
    print('salvo', WIDE)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Tira a emenda entre as cenas e levanta o contraste do mosaico fino.

Dois defeitos de cor no /vulcan:
1. a emenda reta entre as duas cenas Sentinel-2 (16/11 e 27/09): uma metade mais
   verde e escura que a outra;
2. contraste baixo, que deixa o relevo chapado.

A emenda e de BAIXA frequencia, entao some dividindo a imagem pela propria versao
muito borrada (flattening homomorfico) e recolocando a mediana: o detalhe fica, o
degrau entre cenas nao. Depois a curva de contraste e aplicada SO na luminancia,
com o mesmo fator nos tres canais: stretch por canal separado (o que ja foi feito
antes e deu caldo verde) nao entra aqui.

Uso: python3 scripts/vulcan/harmonise-s2.py [--src TIF] [--out TIF]
Depois: python3 scripts/vulcan/tile-s2-mosaic.py --src <out> --out public/data/vulcan/s2
"""
import argparse
import numpy as np
import rasterio
from PIL import Image

SRC = '/workspace/s2/mosaic-visual.tif'
OUT = '/workspace/s2/mosaic-visual-harmonised.tif'
W = np.array([0.299, 0.587, 0.114], dtype=np.float32)
BLOCK = 45          # ~900 px de raio a 20 m -> o que conta como baixa frequencia (~18 km)
GAIN_LO, GAIN_HI = 0.85, 1.18
GAMMA = 1.00        # 1 = sem curva de gama; o contraste vem do ganho abaixo
GAIN = 1.00
CONTRAST = 1.16     # inclinacao em torno do meio
BRIGHT = 1.05       # levantada leve do meio
SAT = 1.02


def low_freq(lum: np.ndarray, block: int) -> np.ndarray:
    h, w = lum.shape
    small = Image.fromarray(np.clip(lum, 0, 255).astype(np.uint8)).resize(
        (max(1, w // block), max(1, h // block)), Image.BILINEAR)
    return np.asarray(small.resize((w, h), Image.BILINEAR), dtype=np.float32)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default=SRC)
    ap.add_argument('--out', default=OUT)
    args = ap.parse_args()

    with rasterio.open(args.src) as src:
        rgb = np.stack([src.read(i) for i in (1, 2, 3)], axis=-1).astype(np.float32)
        profile = src.profile.copy()

    lum = rgb @ W
    lf = low_freq(lum, BLOCK)
    gain = np.clip(float(np.median(lf)) / np.maximum(lf, 1.0), GAIN_LO, GAIN_HI)[..., None]
    out = np.clip(rgb * gain, 0, 255)

    l01 = np.clip((out @ W) / 255.0, 1e-3, 1.0)
    ratio = np.clip(np.power(l01, GAMMA) / l01, 0.6, 2.6)[..., None]
    out = np.clip(out * ratio * GAIN, 0, 255)
    # contraste em torno do meio, sem estourar: e o que o Tupa pediu ("mais contraste")
    out = np.clip((out - 128.0) * CONTRAST + 128.0 * BRIGHT, 0, 255)

    l2 = (out @ W)[..., None]
    out = np.clip(l2 + (out - l2) * SAT, 0, 255)

    profile.update(count=3, dtype='uint8')
    with rasterio.open(args.out, 'w', **profile) as dst:
        for i in range(3):
            dst.write(out[..., i].astype(np.uint8), i + 1)
    print('wrote', args.out, out.shape)


if __name__ == '__main__':
    main()

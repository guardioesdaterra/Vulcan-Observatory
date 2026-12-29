#!/usr/bin/env python3
"""Tira a emenda entre as cenas e levanta o contraste do mosaico fino.

Dois defeitos de cor no /vulcan:
1. a emenda reta entre cenas Sentinel-2: uma metade mais verde e escura que a outra;
2. contraste baixo, que deixa o relevo chapado.

A emenda e de BAIXA frequencia, entao some dividindo a imagem pela propria versao
muito borrada (flattening homomorfico) e recolocando a mediana: o detalhe fica, o
degrau entre cenas nao. Depois a curva de contraste e aplicada SO na luminancia,
com o mesmo fator nos tres canais: stretch por canal separado (o que ja foi feito
antes e deu caldo verde) nao entra aqui.

Processa em faixas de linhas: o mosaico inteiro em float32 nao cabe na memoria
desta maquina (2 GB) e o processo era morto pelo kernel. O campo de baixa
frequencia e calculado uma vez, numa copia bem reduzida, e ampliado por faixa.

Uso: python3 scripts/vulcan/harmonise-s2.py [--src TIF] [--out TIF]
Depois: python3 scripts/vulcan/tile-s2-mosaic.py --src <out> --out public/data/vulcan/s2
"""
import argparse
import numpy as np
import rasterio
from PIL import Image, ImageFilter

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
STRIP = 512         # linhas por faixa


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
        h, w = src.height, src.width
        profile = src.profile.copy()
        # campo de baixa frequencia, calculado numa copia reduzida
        sw, sh = max(2, w // 8), max(2, h // 8)
        small = src.read(out_shape=(3, sh, sw)).astype(np.float32)
        lf_small = low_freq(small[0] * W[0] + small[1] * W[1] + small[2] * W[2], max(1, BLOCK // 8))
        del small
        med = float(np.median(lf_small))

        profile.update(count=3, dtype='uint8')
        with rasterio.open(args.out, 'w', **profile) as dst:
            for y0 in range(0, h, STRIP):
                y1 = min(h, y0 + STRIP)
                rgb = src.read(window=rasterio.windows.Window(0, y0, w, y1 - y0)).astype(np.float32).transpose(1, 2, 0)
                lf = np.asarray(Image.fromarray(np.clip(lf_small, 0, 255).astype(np.uint8)).resize(
                    (w, y1 - y0), Image.BILINEAR), dtype=np.float32)
                gain = np.clip(med / np.maximum(lf, 1.0), GAIN_LO, GAIN_HI)[..., None]
                out = np.clip(rgb * gain, 0, 255)
                del rgb, gain, lf

                l01 = np.clip((out @ W) / 255.0, 1e-3, 1.0)
                ratio = np.clip(np.power(l01, GAMMA) / l01, 0.6, 2.6)[..., None]
                out = np.clip(out * ratio * GAIN, 0, 255)
                del l01, ratio
                out = np.clip((out - 128.0) * CONTRAST + 128.0 * BRIGHT, 0, 255)
                l2 = (out @ W)[..., None]
                out = np.clip(l2 + (out - l2) * SAT, 0, 255)
                del l2
                # Buraco de nodata (pixel que nenhuma cena cobriu) fica preto e no zoom de
                # cidade aparece como ponto preto solto. Preenche com a vizinhanca borrada.
                hole = (out.max(axis=2) < 1)
                if hole.any():
                    blur = np.asarray(Image.fromarray(out.astype(np.uint8)).filter(
                        ImageFilter.GaussianBlur(4)), dtype=np.float32)
                    out = np.where(hole[..., None], blur, out)
                dst.write(out.astype(np.uint8).transpose(2, 0, 1),
                          window=rasterio.windows.Window(0, y0, w, y1 - y0))
                del out
    print('wrote', args.out)


if __name__ == '__main__':
    main()

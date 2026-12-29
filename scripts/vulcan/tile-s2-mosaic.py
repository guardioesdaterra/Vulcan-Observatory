#!/usr/bin/env python3
"""Vira o mosaico Sentinel-2 em tiles XYZ (z10..z14) para drapear no terreno.

Tile raster drapeia no terreno do MapLibre; uma fonte `image` (uma imagem só com
quatro cantos) NÃO drapeia — fica uma placa flutuando. Por isso os tiles.

O mosaico é escrito em UTM 23S com o eixo das linhas para o norte (transform com
e > 0). O reproject do GDAL assume linhas de norte para sul, então o array é
invertido antes e o transform vira norte-para-sul; sem isso a imagem sai em
faixas coloridas.

Uso: python3 scripts/vulcan/tile-s2-mosaic.py [--minz 10] [--maxz 14]
Saída: public/data/vulcan/s2/<z>/<x>/<y>.jpg
"""
import argparse, math, os, shutil
import numpy as np
import rasterio
from rasterio.warp import calculate_default_transform, reproject, Resampling
from PIL import Image

SRC = '/workspace/s2/mosaic-visual.tif'
OUT = '/workspace/Vulcan-Observatory/public/data/vulcan/s2'
R = 20037508.342789244


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--minz', type=int, default=10)
    ap.add_argument('--maxz', type=int, default=14)
    ap.add_argument('--src', default=SRC)
    ap.add_argument('--out', default=OUT)
    ap.add_argument('--res', type=float, default=20)
    ap.add_argument('--min-cover', type=float, default=0.995,
                    help='descarta tile parcial; o preenchimento preto da borda virava uma faixa escura no mapa')
    a = ap.parse_args()

    with rasterio.open(a.src) as src:
        t = src.transform
        flip = t.e > 0
        src_t = t
        if flip:
            src_t = rasterio.Affine(t.a, t.b, t.c, t.d, -t.e, t.f + (src.height - 1) * t.e)
        tr, w, h = calculate_default_transform(src.crs, 'EPSG:3857', src.width, src.height,
                                              *src.bounds, resolution=a.res)
        rgb = np.zeros((h, w, 3), dtype=np.uint8)
        for i in range(3):
            band = src.read(i + 1)
            if flip:
                band = np.flipud(band)
            tmp = np.zeros((h, w), dtype=np.float32)
            reproject(source=band, destination=tmp, src_transform=src_t, src_crs=src.crs,
                      dst_transform=tr, dst_crs='EPSG:3857', resampling=Resampling.bilinear)
            rgb[..., i] = np.clip(tmp, 0, 255).astype(np.uint8)
            del tmp
        print('flip', flip, 'grid', w, h, flush=True)

    left, top = tr.c, tr.f
    right, bottom = left + w * tr.a, top + h * tr.e

    # bbox geográfico só para log
    def lon(x):
        return x / R * 180

    def lat(y):
        return math.degrees(2 * math.atan(math.exp(y / R * math.pi)) - math.pi / 2)

    print('bbox', round(lon(left), 4), round(lat(bottom), 4), round(lon(right), 4), round(lat(top), 4), flush=True)

    img = Image.fromarray(rgb)
    outdir = a.out
    if os.path.isdir(outdir):
        shutil.rmtree(outdir)
    total = 0
    for z in range(a.minz, a.maxz + 1):
        size = 2 * R / (2 ** z)
        # índices de tile que o mosaico cobre, direto em metros (sem ida e volta por lon/lat)
        tx0 = int((left + R) // size)
        tx1 = int((right + R) // size)
        ty0 = int((R - top) // size)
        ty1 = int((R - bottom) // size)
        for x in range(tx0, tx1 + 1):
            x0m = -R + x * size
            x1m = x0m + size
            for y in range(ty0, ty1 + 1):
                y1m = R - y * size
                y0m = y1m - size
                # metros -> pixel do grid reprojetado
                px0 = (x0m - tr.c) / tr.a
                px1 = (x1m - tr.c) / tr.a
                py0 = (y1m - tr.f) / tr.e
                py1 = (y0m - tr.f) / tr.e
                if py0 > py1:
                    py0, py1 = py1, py0
                # parte dentro da imagem
                cx0, cx1 = max(0.0, px0), min(float(w), px1)
                cy0, cy1 = max(0.0, py0), min(float(h), py1)
                if cx1 - cx0 < 0.5 or cy1 - cy0 < 0.5:
                    continue
                # Tile parcial: o canvas de 256 seria preenchido de preto nas bordas e isso
                # aparece como uma faixa escura em volta do mosaico. Melhor nao emitir; a camada
                # larga (s2w) cobre por baixo.
                cover = ((cx1 - cx0) * (cy1 - cy0)) / max(1e-9, (px1 - px0) * (py1 - py0))
                if cover < a.min_cover:
                    continue
                crop = img.crop((int(cx0), int(cy0), int(round(cx1)), int(round(cy1))))
                if crop.width < 1 or crop.height < 1:
                    continue
                # escala do recorte para o tile inteiro e posiciona no canvas.
                # +2 px em cada eixo e -1 no offset: sem essa sobreposicao, o
                # arredondamento deixava uma linha preta de 1 px entre tiles vizinhos.
                scale = 256.0 / (px1 - px0)
                crop = crop.resize((max(1, int(round(crop.width * scale)) + 2),
                                    max(1, int(round(crop.height * scale)) + 2)), Image.LANCZOS)
                canvas = Image.new('RGB', (256, 256), (0, 0, 0))
                ox = int(round((cx0 - px0) * scale)) - 1
                oy = int(round((cy0 - py0) * scale)) - 1
                canvas.paste(crop, (ox, oy))
                d = os.path.join(outdir, str(z), str(x))
                os.makedirs(d, exist_ok=True)
                canvas.save(os.path.join(d, f'{y}.jpg'), quality=84, optimize=True)
                total += 1
        print('z', z, 'ok', flush=True)
    print('tiles', total, flush=True)


if __name__ == '__main__':
    main()

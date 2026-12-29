"""Tapa nuvem branca que o SCL deixou passar, usando uma segunda data como doadora.

O SCL do Sentinel-2 marca nuvem espessa, mas perde cúmulos pequenos: eles ficam
como manchas brancas na imagem final. Este passo acha esses pixels por brilho
alto + baixa saturacao, dilata a mascara e copia do mosaico doador, so onde o
doador tambem nao esta mascarado. A borda leva um feather de 2 px.

Uso: python3 patch-clouds.py principal.tif doador.tif saida.tif [--thr 175]
"""
import sys
import numpy as np
import rasterio
from scipy.ndimage import binary_dilation, gaussian_filter


def cloud_mask(rgb, thr):
    a = rgb.astype('float32')
    br = a.mean(axis=0)
    mx = a.max(axis=0)
    mn = a.min(axis=0)
    sat = (mx - mn) / np.maximum(mx, 1.0)
    m = (br > thr) & (sat < 0.20)
    m = binary_dilation(m, np.ones((3, 3), bool), iterations=3)
    return m


def main():
    src, donor, out = sys.argv[1], sys.argv[2], sys.argv[3]
    thr = float(sys.argv[sys.argv.index('--thr') + 1]) if '--thr' in sys.argv else 175.0
    with rasterio.open(src) as s:
        prof = s.profile.copy()
        A = s.read().astype('float32')
    with rasterio.open(donor) as d:
        B = d.read().astype('float32')
    if B.shape != A.shape:
        sys.exit('tamanhos diferentes: %s %s' % (A.shape, B.shape))
    ma = cloud_mask(A, thr)
    mb = cloud_mask(B, thr)
    # onde o doador tambem esta nublado, nao ha o que copiar
    take = ma & (~mb) & (B.sum(axis=0) > 0)  # sem dado no doador nao serve: vira buraco preto
    # buraco de verdade (sem dado nenhum) tambem vem do doador
    hole = (A.sum(axis=0) == 0) & (B.sum(axis=0) > 0)
    take = take | hole
    print('buraco preenchido %.2f%%' % (100 * hole.mean()), flush=True)
    print('nuvem principal %.2f%%  doador %.2f%%  tapado %.2f%%'
          % (100 * ma.mean(), 100 * mb.mean(), 100 * take.mean()), flush=True)
    # feather: peso 1 no miolo da nuvem, 0 fora dela
    w = gaussian_filter(take.astype('float32'), 2.0)
    w = np.clip(w * 1.6, 0, 1)
    for i in range(3):
        A[i] = A[i] * (1 - w) + B[i] * w
    # buraco: copia direta, sem feather
    for i in range(3):
        A[i][hole] = B[i][hole]
    if '--black' in sys.argv:
        bp = float(sys.argv[sys.argv.index('--black') + 1])
        A = (A - bp) * 255.0 / (255.0 - bp)
    if '--lift' in sys.argv:
        g = float(sys.argv[sys.argv.index('--lift') + 1])
        A = 255.0 * np.clip(A / 255.0, 0, 1) ** g
    prof.update(dtype='uint8', compress='deflate', tiled=True)
    with rasterio.open(out, 'w', **prof) as o:
        o.write(np.clip(A, 0, 255).astype('uint8'))
    print('salvo', out, flush=True)


if __name__ == '__main__':
    main()

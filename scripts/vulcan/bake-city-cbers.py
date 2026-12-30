#!/usr/bin/env python3
"""Recorte CBERS-4A/WPM 2 m (INPE) por cidade, em tiles XYZ z14-z16.

Licença verificada na própria coleção do INPE (STAC data.inpe.br/bdc/stac/v1):
CB4A-WPM-PCA-FUSED-1 declara "Creative-Commons-Attribution-4.0-International".
Crédito: "CBERS-4A/WPM © INPE (CC BY 4.0)".

As cenas são COG de ~3,6 GB servidos com Range: leio só a janela da cidade.

Uso: python3 scripts/vulcan/bake-city-cbers.py pocos-de-caldas [outra...]
Saída: public/data/vulcan/s2c/<slug>/<z>/<x>/<y>.webp
"""
import json, math, os, sys, urllib.request
import numpy as np
import rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform, transform_bounds, reproject
from PIL import Image, ImageFilter

OUT = '/workspace/Vulcan-Observatory/public/data/vulcan/s2c'
STAC = 'https://data.inpe.br/bdc/stac/v1/search'
COLL = 'CB4A-WPM-PCA-FUSED-1'
RADIUS_KM = 2.0
# z12 e z13 tambem: no zoom de entrada (14.4) o MapLibre pede o tile do zoom inteiro, e um
# conjunto que so tem z14+ nao desenha nada se a camera parar abaixo disso.
MINZ, MAXZ = 12, 16
CITIES = {
    'pocos-de-caldas': (-21.790032, -46.564793), 'aguas-da-prata': (-21.946428, -46.719212),
    'caldas': (-21.923611, -46.386111), 'andradas': (-22.069341, -46.570758),
    'ibitiura-de-minas': (-22.060833, -46.439722), 'santa-rita-de-caldas': (-22.028889, -46.336944),
    'sao-joao-da-boa-vista': (-21.969399, -46.799116), 'bandeira-do-sul': (-21.728056, -46.385555),
    'divinolandia': (-21.660458, -46.737115), 'santo-antonio-do-jardim': (-22.115854, -46.683954),
    'botelhos': (-21.649413, -46.395509), 'sao-sebastiao-da-grama': (-21.711885, -46.828416),
    'vargem-grande-do-sul': (-21.831064, -46.893303),
}


def search(lat, lon):
    dlat = RADIUS_KM / 110.57
    dlon = RADIUS_KM / (111.32 * math.cos(math.radians(lat)))
    body = {"collections": [COLL], "bbox": [lon - dlon, lat - dlat, lon + dlon, lat + dlat],
            "datetime": os.environ.get("CBERS_START", "2025-06-01") + "T00:00:00Z/" + os.environ.get("CBERS_END", "2026-12-29") + "T00:00:00Z", "limit": 20}
    req = urllib.request.Request(STAC, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=90))
    return d.get('features', [])


def deg2num(lat, lon, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def num2deg(x, y, z):
    n = 2 ** z
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))), x / n * 360 - 180


CACHE = '/workspace/s2c-cache'


def bake(slug, fetch_only=False, tile_only=False, radius_km=None):
    global RADIUS_KM
    if radius_km:
        RADIUS_KM = radius_km
    lat, lon = CITIES[slug]
    cached = os.path.join(CACHE, slug + '.tif')
    feats = search(lat, lon)
    if not feats:
        print(slug, 'sem cena'); return
    feats.sort(key=lambda f: f['properties'].get('datetime', ''), reverse=True)
    dlat = RADIUS_KM / 110.57
    dlon = RADIUS_KM / (111.32 * math.cos(math.radians(lat)))
    bbox = (lon - dlon, lat - dlat, lon + dlon, lat + dlat)
    # A busca devolve cena que apenas toca a janela. Aguas da Prata fica 200 m ao sul do limite
    # das cenas 203_140, e essas entravam como "mais novas" e voltavam 100% vazias. So entram
    # cenas cuja pegada contem a janela inteira.
    inside = [f for f in feats
              if f['bbox'][0] <= bbox[0] and f['bbox'][1] <= bbox[1]
              and f['bbox'][2] >= bbox[2] and f['bbox'][3] >= bbox[3]]
    if inside:
        feats = inside
    print(slug, [f['id'] for f in feats[:3]], flush=True)
    if tile_only:
        if not os.path.exists(cached):
            sys.exit('sem cache para ' + slug)
        with rasterio.open(cached) as c:
            arr = c.read(); tr = c.transform; crs = c.crs
        return tile(slug, arr, tr, crs)
    arr = None
    tr = crs = None
    used = []
    def probe(f):
        with rasterio.open(f['assets']['tci']['href']) as s:
            b = transform_bounds('EPSG:4326', s.crs, *bbox)
            w = from_bounds(*b, transform=s.transform)
            w = rasterio.windows.Window(round(w.col_off), round(w.row_off), round(w.width), round(w.height))
            a = s.read(window=w, out_shape=(3, 200, 200), resampling=rasterio.enums.Resampling.average)
            empty = float((a == 0).all(axis=0).mean())
            # Buraco nao e o unico caso ruim: Aguas da Prata voltou 0% de buraco e brilho 1,
            # ou seja, preenchimento. Tambem nao serve.
            dark = float((a.mean(axis=0) < 6).mean())
            return max(empty, dark)
    # Sonda no maximo 3 cenas: cada abertura de COG remoto custa dezenas de segundos.
    # PROBE=0 pula a sonda e usa a cena mais nova.
    if os.environ.get('PROBE') == '0':
        scored = [(0.0, f) for f in feats[:1]]
    else:
        # Sonda em ordem e para na primeira cena sem buraco: cada abertura de COG remoto custa
        # uns 30 s e na maioria das cidades a cena mais nova ja cobre a janela inteira.
        scored = []
        for f in feats[:3]:
            sc = probe(f)
            scored.append((sc, f))
            print(' sonda', f['id'][-18:], round(sc, 2), flush=True)
            if sc <= 0.005:
                break
        scored.sort(key=lambda t: t[0])
    print(' cobertura', [(round(sc, 2), f['id'][-18:]) for sc, f in scored], flush=True)
    feats = [f for sc, f in scored]
    # Doador so serve se tiver a mesma janela do raster base. Cena de outra orbita/ponto tem
    # recorte diferente e era descartada na hora de tapar buraco. Entao as mesmas orbitas/pontos
    # da base vem logo depois dela.
    if feats:
        pr = feats[0]['id'].rsplit('_', 2)[-2:]
        feats = [feats[0]] + [f for f in feats[1:] if f['id'].rsplit('_', 2)[-2:] == pr] \
                + [f for f in feats[1:] if f['id'].rsplit('_', 2)[-2:] != pr]
    # SCENES=1: le so a melhor cena. Cada leitura remota custa ~40 s e a segunda so serve para
    # tapar buraco; quando a primeira ja vem com 0% de vazio, ler as outras e tempo perdido.
    if os.environ.get('SCENES'):
        feats = feats[:int(os.environ['SCENES'])]
    for f in feats[:3]:
        href = f['assets']['tci']['href']
        more = None
        with rasterio.open(href) as s:
            b = transform_bounds('EPSG:4326', s.crs, *bbox)
            w = from_bounds(*b, transform=s.transform)
            w = rasterio.windows.Window(round(w.col_off), round(w.row_off), round(w.width), round(w.height))
            if arr is None:
                arr = s.read(window=w)
                tr = rasterio.windows.transform(w, s.transform)
                crs = s.crs
            else:
                if s.crs != crs or w.width != arr.shape[2] or w.height != arr.shape[1]:
                    continue
                more = s.read(window=w)
        need = (arr == 0).all(axis=0)
        # Leitura na borda da cena volta menor que a janela (Sao Joao: 877 de 2024 colunas).
        # Sem forma igual, nao da para casar pixel com pixel.
        if more is not None and (more.shape[1] != arr.shape[1] or more.shape[2] != arr.shape[2]):
            print(' cena', f['id'][-18:], 'janela parcial', more.shape[1:], '!=', arr.shape[1:], '- ignorada', flush=True)
            more = None
        if need.any() and more is not None:
            arr[:, need] = more[:, need]
        used.append(f['id'])
        print(' cena', f['id'], 'vazio %.0f%%' % (100 * float((arr == 0).all(axis=0).mean())), flush=True)
        if not (arr == 0).all(axis=0).any():
            break
    print(' janela', arr.shape, flush=True)
    # Se nenhuma cena cobre a cidade, nao escreve nada: tile preto e pior que tile nenhum.
    if float((arr.mean(axis=0) < 6).mean()) > 0.6:
        print(' sem cobertura util em', slug, '- nada foi gravado', flush=True)
        return
    os.makedirs(CACHE, exist_ok=True)
    with rasterio.open(cached, 'w', driver='GTiff', height=arr.shape[1], width=arr.shape[2],
                       count=3, dtype=arr.dtype, crs=crs, transform=tr) as c:
        c.write(arr)
    json.dump({'scene': used, 'datetime': feats[0]['properties'].get('datetime')}, open(os.path.join(CACHE, slug + '.json'), 'w'))
    print(' cache', cached, flush=True)
    if fetch_only:
        return
    return tile(slug, arr, tr, crs, used, feats[0]['properties'].get('datetime'))


# A cor vem do mosaico que a pagina usa hoje. O arquivo antigo (mosaic-visual.tif) e da
# montagem v7, com a imagem deslocada por quilometros: misturar com ele punha o campo em cima
# da cidade. Se o mosaico atual nao existir, o recorte sai so com o CBERS.
S2_FINE = '/workspace/s2/mosaic-s27-harm.tif'
NO_BLEND = False


def stretch(arr, lo=2, hi=98):
    out = arr.astype(np.float32)
    for i in range(3):
        band = out[i]
        ok = band > 0
        if ok.sum() < 100:
            continue
        a, b = np.percentile(band[ok], lo), np.percentile(band[ok], hi)
        if b - a < 1:
            continue
        out[i] = np.clip((band - a) / (b - a) * 255.0, 0, 255)
    # saturacao leve em torno da media
    m = out.mean(axis=0, keepdims=True)
    out = np.clip(m + (out - m) * 1.18, 0, 255)
    return out.astype(np.uint8)


def box_mean(a, r):
    """Media em janela (2r+1) por soma integral, sem scipy."""
    pad = np.pad(a, r, mode='edge').astype(np.float64)
    ii = pad.cumsum(0).cumsum(1)
    ii = np.pad(ii, ((1, 0), (1, 0)))
    h, w = a.shape
    k = 2 * r + 1
    return ((ii[k:k + h, k:k + w] - ii[0:h, k:k + w] - ii[k:k + h, 0:w] + ii[0:h, 0:w]) / (k * k)).astype(np.float32)


def blend_with_s2(arr, tr, crs):
    """Detalhe do CBERS 2 m sobre a cor do nosso Sentinel-2 20 m.

    Nao e razao de luminancia (testei: sai borrado). E transferencia de alta
    frequencia: a cor vem do Sentinel-2 e o detalhe fino do CBERS (o que sobra
    depois de tirar a media local) e somado por cima. A cidade ganha quarteiroes
    e ruas de 2 m sem herdar o tom chalky do PCA-fused.
    """
    if not os.path.exists(S2_FINE):
        return arr
    s2 = np.zeros(arr.shape, dtype=np.float32)
    try:
        with rasterio.open(S2_FINE) as f:
            for i in range(3):
                reproject(source=rasterio.band(f, i + 1), destination=s2[i], src_transform=f.transform,
                          src_crs=f.crs, dst_transform=tr, dst_crs=crs,
                          resampling=rasterio.enums.Resampling.bilinear)
    except Exception as e:
        print(' s2 falhou', repr(e)[:80], flush=True)
        return arr
    cb = arr.astype(np.float32)
    lum = cb.mean(axis=0)
    detail = np.clip(lum - box_mean(lum, 9), -38, 38)
    ok = (s2.min(axis=0) > 4)
    out = s2 + detail[None, :, :]
    out[:, ~ok] = cb[:, ~ok]
    print(' blend detalhe', int(ok.sum()), 'px', flush=True)
    return np.clip(out, 0, 255).astype(np.uint8)


def stretch(arr, lo=2, hi=98):
    out = arr.astype(np.float32)
    for i in range(3):
        band = out[i]
        ok = band > 0
        if ok.sum() < 100:
            continue
        a, b = np.percentile(band[ok], lo), np.percentile(band[ok], hi)
        if b - a < 1:
            continue
        out[i] = np.clip((band - a) / (b - a) * 255.0, 0, 255)
    # saturacao leve em torno da media
    m = out.mean(axis=0, keepdims=True)
    out = np.clip(m + (out - m) * 1.18, 0, 255)
    return out.astype(np.uint8)


def blend_with_s2(arr, tr, crs):
    """Luminancia do CBERS 2 m + cor do nosso Sentinel-2 20 m.

    O PCA-fused do CBERS tem cor chalky (achatada, azulada). O Sentinel-2 tem cor
    natural, mas so 20 m. Aqui a razao de luminancia do CBERS (2 m) e aplicada
    sobre a cor do Sentinel-2, entao a cidade ganha a estrutura de 2 m sem herdar
    o tom do CBERS.
    """
    if not os.path.exists(S2_FINE):
        return arr
    s2 = np.zeros(arr.shape, dtype=np.float32)
    try:
        with rasterio.open(S2_FINE) as f:
            for i in range(3):
                reproject(source=rasterio.band(f, i + 1), destination=s2[i], src_transform=f.transform,
                          src_crs=f.crs, dst_transform=tr, dst_crs=crs, resampling=rasterio.enums.Resampling.bilinear)
    except Exception as e:
        print(' s2 falhou', repr(e)[:80], flush=True)
        return arr
    cb = arr.astype(np.float32)
    lum_cb = cb.mean(axis=0) + 1e-3
    lum_s2 = s2.mean(axis=0) + 1e-3
    # arr ja veio com clip(1,255): buraco de cena virava quase-preto opaco e chegava assim no
    # tile. Onde o CBERS nao tem dado, quem manda e o mosaico.
    hole = (cb.mean(axis=0) <= 4)
    ok = (s2.min(axis=0) > 4) & (lum_cb > 4) & (~hole)
    # ganho de detalhe limitado, para nao virar chapado nem estourar
    ratio = np.clip(lum_cb / lum_s2, 0.55, 1.9)
    out = s2 * ratio[None, :, :]
    out[:, ~ok] = cb[:, ~ok]
    # Tom (Main, 17:45): o recorte saia 11% mais escuro em Vargem e 43% mais claro em Caldas
    # que o mosaico de base. Iguala a media por canal a do mosaico na mesma janela, ganho
    # limitado para nao virar chapado.
    for c in range(3):
        a = out[c][ok]; b = s2[c][ok]
        if a.size > 5000 and a.mean() > 1:
            g = float(np.clip(b.mean() / a.mean(), 0.72, 1.38))
            out[c] = out[c] * g
    print(' tom: ganho por canal', [round(float(np.clip(s2[c][ok].mean()/max(out[c][ok].mean(),1e-3),0.72,1.38)),2) for c in range(3)], flush=True)
    # Agua (escritor, 18:42): o PCA do CBERS deixa a agua num azul chapado que le como
    # preenchimento. Puxa para cinza-esverdeado dessaturado, mantendo o brilho.
    rgb = out
    r,g,b = rgb[0], rgb[1], rgb[2]
    water = (b > r * 1.18) & (b > 35) & (b > g * 1.02)
    if water.any():
        lum = 0.30 * r + 0.59 * g + 0.11 * b
        target = np.stack([lum * 0.94, lum * 1.0, lum * 1.02])
        w = water[None, :, :]
        rgb = np.where(w, 0.25 * rgb + 0.75 * target, rgb)
        print(' agua dessaturada', int(water.sum()), 'px', flush=True)
    out = rgb
    fill = hole & (s2.min(axis=0) > 4)
    out[:, fill] = s2[:, fill]
    print(' buraco coberto pelo mosaico', int(fill.sum()), 'px de', int(hole.sum()), flush=True)
    print(' blend', int(ok.sum()), 'px', flush=True)
    return np.clip(out, 0, 255).astype(np.uint8)


def prepare_blockwise(arr, tr, crs, block=512):
    """stretch + blend em faixas de linhas, para caber em memoria.

    A janela de Pocos a 5,35 km tem 5400x5400 px; stretch e blend criavam meia duzia de
    arrays float32 do tamanho inteiro (~350 MB cada) e o processo era morto por falta de
    memoria (exit 137). Aqui os percentis saem de uma amostra e o resto e processado em
    faixas de 512 linhas, com pico de ~150 MB.
    """
    from rasterio import Affine
    H = arr.shape[1]
    # percentis do stretch a partir de uma amostra (passo 6), para nao abrir a imagem inteira
    sample = arr[:, ::6, ::6].astype(np.float32)
    lim = []
    for i in range(3):
        band = sample[i]
        ok = band > 0
        if ok.sum() < 100:
            lim.append(None)
            continue
        a, b = np.percentile(band[ok], 2), np.percentile(band[ok], 98)
        lim.append((a, b) if b - a >= 1 else None)
    del sample
    out = np.zeros(arr.shape, dtype=np.uint8)
    s2f = S2_FINE if (not NO_BLEND and os.path.exists(S2_FINE)) else None
    # Borda do DADO (escritor, 21:00: as arestas retas em Divinolandia, Sao Sebastiao e Santa
    # Rita sao corte de cena/nodata, nao o circulo). Onde o CBERS acaba, o tile caia de
    # "detalhe 2 m" para "mosaico puro" numa linha reta. Aqui a validade vira uma mascara
    # suave de ~40 m e a passagem de um para o outro e gradual, seja qual for o formato do
    # corte (borda de cena, buraco de nuvem, limite de orbita).
    valid = (arr.max(axis=0) > 4).astype(np.uint8) * 255
    soft = np.asarray(Image.fromarray(valid).filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255.0
    del valid
    for r0 in range(0, H, block):
        r1 = min(H, r0 + block)
        sub = arr[:, r0:r1, :].astype(np.float32)
        for i in range(3):
            if lim[i] is None:
                continue
            a, b = lim[i]
            sub[i] = np.clip((sub[i] - a) / (b - a) * 255.0, 0, 255)
        m = sub.mean(axis=0, keepdims=True)
        sub = np.clip(m + (sub - m) * 1.18, 0, 255)
        if s2f is None:
            out[:, r0:r1, :] = sub.astype(np.uint8)
            continue
        tr_b = Affine(tr.a, tr.b, tr.c + r0 * tr.b, tr.d, tr.e, tr.f + r0 * tr.e)
        s2 = np.zeros(sub.shape, dtype=np.float32)
        try:
            with rasterio.open(s2f) as f:
                for i in range(3):
                    reproject(source=rasterio.band(f, i + 1), destination=s2[i], src_transform=f.transform,
                              src_crs=f.crs, dst_transform=tr_b, dst_crs=crs,
                              resampling=rasterio.enums.Resampling.bilinear)
        except Exception as e:
            print(' s2 falhou', repr(e)[:80], flush=True)
            out[:, r0:r1, :] = sub.astype(np.uint8)
            continue
        lum_cb = sub.mean(axis=0) + 1e-3
        lum_s2 = s2.mean(axis=0) + 1e-3
        s2bad = (s2.min(axis=0) <= 4)
        # Onde o CBERS nao tem dado (buraco de cena) o mosaico entra com a cor pura: sem isso
        # a razao de luminancia de um buraco (quase zero) escurecia a faixa toda.
        bad = s2bad | (lum_cb <= 4) | (sub.mean(axis=0) <= 4)
        ratio = np.where(bad, 1.0, np.clip(lum_cb / lum_s2, 0.60, 1.45))
        # Realce contido (Main, 21:56: o centro de Andradas estourava em branco). A razao
        # chegava a 1,9 no tecido urbano claro do CBERS e empurrava o miolo para 255; aqui a
        # razao fecha em 1,45 e o topo tem joelho suave, entao a cidade fica clara sem perder
        # telhado e rua.
        detail = np.clip(s2 * ratio[None, :, :], 0, 255)
        hi = 228.0
        over = detail > hi
        if over.any():
            detail[over] = hi + (detail[over] - hi) * 0.35
        pure = s2.copy()
        if s2bad.any():
            pure[:, s2bad] = sub[:, s2bad]
        msk = soft[r0:r1][None, :, :]
        blk = pure * (1.0 - msk) + detail * msk
        out[:, r0:r1, :] = np.clip(blk, 0, 255).astype(np.uint8)
        del sub, s2, lum_cb, lum_s2, ratio, blk, bad, s2bad
    print(' prepare em faixas', arr.shape, flush=True)
    return out


def tone_gain(arr, tr, crs):
    """Ganho para a luminancia media do recorte bater com a do mosaico base.

    O escritor mediu |dL| de ate 14,8 entre o recorte e a base (Pocos +14,8, Vargem -11,7).
    A cor ja vem do mosaico, mas o clip da razao de luminancia e o stretch deixam a media
    fora. Aqui a media do recorte e comparada com a do mosaico na mesma grade e o ganho
    global corrige; a diferenca residual sai no log para conferir.
    """
    if not os.path.exists(S2_FINE):
        return 1.0, 0.0
    s2 = np.zeros(arr.shape, dtype=np.float32)
    try:
        with rasterio.open(S2_FINE) as f:
            for i in range(3):
                reproject(source=rasterio.band(f, i + 1), destination=s2[i], src_transform=f.transform,
                          src_crs=f.crs, dst_transform=tr, dst_crs=crs,
                          resampling=rasterio.enums.Resampling.average)
    except Exception as e:
        print(' s2 falhou no tom', repr(e)[:70], flush=True)
        return 1.0, 0.0
    lum_a = arr.astype(np.float32).mean(axis=0)
    lum_s = s2.mean(axis=0)
    ok = (lum_a > 4) & (lum_s > 4)
    if ok.sum() < 5000:
        return 1.0, 0.0
    k = float(lum_s[ok].mean() / max(1e-3, float(lum_a[ok].mean())))
    k = float(np.clip(k, 0.7, 1.3))
    resid = float(lum_s[ok].mean() - lum_a[ok].mean() * k)
    print(' tom ganho %.3f residuo %.2f (0-255)' % (k, resid), flush=True)
    return k, resid


def tile_wide(slug, wide, trw, core, trc, crs, used, when, wide_km, core_km):
    """Tiles a partir de duas fontes: 4 m na area toda, 2 m so no miolo.

    Motivo (escritor, 21:34): a vista obliqua mostra 8-10 km, entao o recorte de 2,6 km
    deixava a borda dentro do quadro. Agora o raio vai a wide_km e o degrade comeca 1,5 km
    antes da borda. Como z15 ja e ~4,8 m/px, o miolo de 2 m so e necessario no z16: assim o
    numero de tiles fica em ~350 por cidade em vez de ~900.
    """
    lat, lon = CITIES[slug]
    # Pasta limpa: tile do raio antigo ficaria servido ao lado do novo e a borda velha
    # reapareceria no meio do recorte novo.
    import shutil
    shutil.rmtree(os.path.join(OUT, slug), ignore_errors=True)
    wide = np.clip(wide, 1, 255).astype(np.uint8)
    wide = prepare_blockwise(wide, trw, crs)
    k, resid = tone_gain(wide, trw, crs)
    if abs(k - 1.0) > 0.002:
        wide = np.clip(wide.astype(np.float32) * k, 0, 255).astype(np.uint8)
    core = np.clip(core, 1, 255).astype(np.uint8)
    core = prepare_blockwise(core, trc, crs)
    if abs(k - 1.0) > 0.002:
        core = np.clip(core.astype(np.float32) * k, 0, 255).astype(np.uint8)
    pw = os.path.join(CACHE, slug + '-wide-blend.tif')
    pc = os.path.join(CACHE, slug + '-core-blend.tif')
    for path, arr, tr in ((pw, wide, trw), (pc, core, trc)):
        with rasterio.open(path, 'w', driver='GTiff', height=arr.shape[1], width=arr.shape[2], count=3,
                           dtype='uint8', crs=crs, transform=tr) as d:
            d.write(arr)
    FEATHER = 1500.0
    total = skipped = 0
    srcs = {}
    for tag, path in (('wide', pw), ('core', pc)):
        s = rasterio.open(path)
        left, top = s.transform.c, s.transform.f
        l0, b0, l1, t1 = transform_bounds(s.crs, 'EPSG:4326', left,
                                          top + s.height * s.transform.e,
                                          left + s.width * s.transform.a, top)
        srcs[tag] = (s, l0, b0, l1, t1, transform_bounds('EPSG:4326', s.crs, l0, b0, l1, t1))
    sw, wl0, wb0, wl1, wt1, (wx0, wy0, wx1, wy1) = srcs['wide']
    cx_m = 0.5 * (wx0 + wx1)
    cy_m = 0.5 * (wy0 + wy1)
    rad_m = 0.5 * min(wx1 - wx0, wy1 - wy0) - 200.0
    for z in range(MINZ, MAXZ + 1):
        tag = 'core' if z >= 16 else 'wide'
        src, lon0, lat0, lon1, lat1, _ = srcs[tag]
        x0, y0 = deg2num(lat1, lon0, z)
        x1, y1 = deg2num(lat0, lon1, z)
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                tlat1, tlon0 = num2deg(x, y, z)
                tlat0, tlon1 = num2deg(x + 1, y + 1, z)
                if tlon1 < wl0 or tlon0 > wl1 or tlat1 < wb0 or tlat0 > wt1:
                    skipped += 1
                    continue
                if tlon1 < lon0 or tlon0 > lon1 or tlat1 < lat0 or tlat0 > lat1:
                    skipped += 1
                    continue
                l, b, r, t = transform_bounds('EPSG:4326', src.crs, tlon0, tlat0, tlon1, tlat1)
                dst_tr = rasterio.transform.from_bounds(l, b, r, t, 256, 256)
                out = np.zeros((3, 256, 256), dtype=np.uint8)
                for i in range(3):
                    reproject(source=rasterio.band(src, i + 1), destination=out[i],
                              dst_transform=dst_tr, dst_crs=src.crs,
                              resampling=rasterio.enums.Resampling.bilinear)
                rgb = np.transpose(out, (1, 2, 0))
                yy, xx = np.mgrid[0:256, 0:256]
                px = dst_tr.c + (xx + 0.5) * dst_tr.a
                py = dst_tr.f + (yy + 0.5) * dst_tr.e
                dist = np.hypot(px - cx_m, py - cy_m)
                tt = np.clip((rad_m - dist) / FEATHER, 0, 1)
                a = tt * tt * (3.0 - 2.0 * tt)
                if a.max() <= 0.002:
                    skipped += 1
                    continue
                if a.min() < 0.999:
                    soft = np.asarray(Image.fromarray(rgb, 'RGB').filter(ImageFilter.GaussianBlur(1.6)))
                    w = ((1.0 - a) * 0.85)[..., None]
                    rgb = np.clip(rgb.astype(np.float32) * (1.0 - w) + soft.astype(np.float32) * w, 0, 255).astype(np.uint8)
                rgba = np.dstack([rgb, (a * 255).astype(np.uint8)])
                d2 = os.path.join(OUT, slug, str(z), str(x))
                os.makedirs(d2, exist_ok=True)
                Image.fromarray(rgba, 'RGBA').save(os.path.join(d2, f'{y}.webp'), quality=82, method=4)
                total += 1
    for s in srcs.values():
        s[0].close()
    for path in (pw, pc):
        if os.path.exists(path):
            os.remove(path)
    meta = {'slug': slug, 'scene': used or [], 'datetime': when, 'crs': str(crs),
            'radius_km': wide_km, 'core_km': core_km, 'resolution_m': 2, 'tiles': total,
            'minzoom': MINZ, 'maxzoom': MAXZ, 'ext': 'webp', 'tone_gain': round(k, 3),
            'tone_residue': round(resid, 2),
            'bbox': [wl0, wb0, wl1, wt1],
            'source': {'name': 'CBERS-4A/WPM PCA fused (INPE, Brazil Data Cube)',
                       'license': 'CC BY 4.0', 'collection': COLL}}
    json.dump(meta, open(os.path.join(OUT, slug, 'meta.json'), 'w'), ensure_ascii=False, indent=1)
    print(' tiles', total, 'parciais', skipped, flush=True)

def tile(slug, arr, tr, crs, used=None, when=None):
    """Recorta os tiles direto do GeoTIFF em cache, por reproject.

    Crop + paste nao serve aqui: tile de borda cai fora da janela e o PIL devolve
    faixas horizontais. O reproject por tile amostra a janela inteira e nao deixa
    preto no canto.
    """
    side = os.path.join(CACHE, slug + '.json')
    if (used is None or not used) and os.path.exists(side):
        try:
            info = json.load(open(side))
            used = info.get('scene') or []
            when = when or info.get('datetime')
        except Exception:
            used = []
    used = used or []
    lat, lon = CITIES[slug]
    arr = np.clip(arr, 1, 255).astype(np.uint8)
    if arr.shape[1] * arr.shape[2] > 1_000_000:
        arr = prepare_blockwise(arr, tr, crs)
    else:
        arr = stretch(arr)
        if not NO_BLEND:
            arr = blend_with_s2(arr, tr, crs)
    tmp = os.path.join(CACHE, slug + '-blend.tif')
    with rasterio.open(tmp, 'w', driver='GTiff', height=arr.shape[1], width=arr.shape[2], count=3,
                       dtype='uint8', crs=crs, transform=tr) as d:
        d.write(arr)
    total = skipped = 0
    with rasterio.open(tmp) as src:
        # centro da cidade nas coordenadas do raster (metros na UTM), para a mascara de borda
        left, top = src.transform.c, src.transform.f
        lon0, lat0, lon1, lat1 = transform_bounds(src.crs, 'EPSG:4326', left,
                                                  top + src.height * src.transform.e,
                                                  left + src.width * src.transform.a, top)
        # janela em metros no CRS do raster, para a mascara de borda
        x0m, y0m, x1m, y1m = transform_bounds('EPSG:4326', src.crs, lon0, lat0, lon1, lat1)
        for z in range(MINZ, MAXZ + 1):
            x0, y0 = deg2num(lat1, lon0, z)
            x1, y1 = deg2num(lat0, lon1, z)
            for x in range(x0, x1 + 1):
                for y in range(y0, y1 + 1):
                    tlat1, tlon0 = num2deg(x, y, z)
                    tlat0, tlon1 = num2deg(x + 1, y + 1, z)
                    # Emite tambem o tile que encosta na janela: exigir o tile inteiro dentro
                    # dela deixava zoom sem nenhum tile (Caldas nao tinha z14, e o zoom de
                    # entrada pede justamente z14) e o de Andradas virava um retangulo duro.
                    if tlon1 < lon0 or tlon0 > lon1 or tlat1 < lat0 or tlat0 > lat1:
                        skipped += 1
                        continue
                    l, b, r, t = transform_bounds('EPSG:4326', src.crs, tlon0, tlat0, tlon1, tlat1)
                    dst_tr = rasterio.transform.from_bounds(l, b, r, t, 256, 256)
                    out = np.zeros((3, 256, 256), dtype=np.uint8)
                    for i in range(3):
                        reproject(source=rasterio.band(src, i + 1), destination=out[i],
                                  dst_transform=dst_tr, dst_crs=src.crs,
                                  resampling=rasterio.enums.Resampling.bilinear)
                    d2 = os.path.join(OUT, slug, str(z), str(x))
                    os.makedirs(d2, exist_ok=True)
                    # Borda em degradê (Main, 16:18): o recorte de 2 m entrava como um retângulo
                    # de tom mais quente no meio do Sentinel. Aqui cada pixel recebe alfa pela
                    # distância ao centro do recorte, então a imagem se funde com o mosaico.
                    rgb = np.transpose(out, (1, 2, 0))
                    yy, xx = np.mgrid[0:256, 0:256]
                    px = dst_tr.c + (xx + 0.5) * dst_tr.a
                    py = dst_tr.f + (yy + 0.5) * dst_tr.e
                    # Recorte CIRCULAR (Tupa, 18:08: 'never a square more nitid but always a
                    # circle, merged morphed'). O alfa vem da distancia ao centro da cidade,
                    # nao da borda do retangulo: o limite do 2 m e um circulo que se
                    # dissolve no mosaico, sem aresta reta em nenhum zoom.
                    cx_m = 0.5 * (x0m + x1m)
                    cy_m = 0.5 * (y0m + y1m)
                    rad_m = 0.5 * min(x1m - x0m, y1m - y0m) - 200.0
                    # MORFOSE (Tupa, 20:43 'improve merge morph'): a rampa linear de 800 m
                    # deixava uma coroa visivel onde a imagem de 2 m comecava a sumir, porque a
                    # inclinacao muda de repente nas duas pontas. Smoothstep tem derivada zero
                    # em alpha=0 e em alpha=1, entao o limite deixa de ter contorno. A faixa
                    # acompanha o raio para Vargem Grande (2,05 km) nao virar um borrao.
                    feather_m = min(1100.0, 0.45 * rad_m)
                    t = np.clip((rad_m - np.hypot(px - cx_m, py - cy_m)) / feather_m, 0, 1)
                    a = t * t * (3.0 - 2.0 * t)
                    # Tile inteiramente fora do circulo nao e escrito.
                    if a.max() <= 0.002:
                        skipped += 1
                        continue
                    # Na faixa de transicao o detalhe tambem perde nitidez aos poucos: o pixel
                    # mistura com uma versao desfocada na mesma proporcao em que perde alfa,
                    # senao a textura corta de 2 m para 10 m numa linha so.
                    if a.min() < 0.999:
                        soft = np.asarray(Image.fromarray(rgb, 'RGB').filter(ImageFilter.GaussianBlur(1.6)))
                        w = ((1.0 - a) * 0.85)[..., None]
                        rgb = np.clip(rgb.astype(np.float32) * (1.0 - w) + soft.astype(np.float32) * w, 0, 255).astype(np.uint8)
                    # WebP com alfa: o circulo continua sendo canal alfa (o mapa mostra a base
                    # por baixo, sem precisar casar tom) e o arquivo fica do tamanho de um JPEG.
                    # Cozinhar a base no RGB tentou casar o tom do layer base e falhou: o mapa
                    # aplica saturacao/contraste/brilho no raster, e a diferenca aparecia como
                    # bloco reto em Ibitiura, Andradas e Pocos (escritor, 20:33).
                    rgba = np.dstack([rgb, (a * 255).astype(np.uint8)])
                    Image.fromarray(rgba, 'RGBA').save(os.path.join(d2, f'{y}.webp'), quality=82, method=4)
                    total += 1
    radius_km = round(((lon1 - lon0) * 111.32 * math.cos(math.radians(lat))) / 2, 2)
    meta = {'slug': slug, 'scene': used, 'datetime': when, 'crs': str(crs),
            'radius_km': radius_km, 'resolution_m': 2, 'tiles': total, 'minzoom': MINZ, 'maxzoom': MAXZ,
            'bbox': [lon0, lat0, lon1, lat1], 'ext': 'webp',
            'source': {'name': 'CBERS-4A/WPM PCA fused (INPE, Brazil Data Cube)', 'collection': COLL,
                       'href': 'https://data.inpe.br/bdc/stac/v1/collections/' + COLL, 'license': 'CC BY 4.0'}}
    json.dump(meta, open(os.path.join(OUT, slug, 'meta.json'), 'w'), indent=1)
    print(' tiles', total, 'parciais', skipped, flush=True)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    globals()['NO_BLEND'] = '--no-blend' in sys.argv
    fetch_only = '--fetch-only' in sys.argv
    radius = None
    for a in sys.argv[1:]:
        if a.startswith('--radius='):
            radius = float(a.split('=', 1)[1])
    tile_only = '--tile-only' in sys.argv
    if '--tile-wide' in sys.argv:
        wide_km = core_km = None
        for a in sys.argv[1:]:
            if a.startswith('--wide='):
                wide_km = float(a.split('=', 1)[1])
            if a.startswith('--core='):
                core_km = float(a.split('=', 1)[1])
        for slug in (args or ['pocos-de-caldas']):
            pw = os.path.join(CACHE, slug + '-wide.tif')
            pc = os.path.join(CACHE, slug + '-core.tif')
            if not (os.path.exists(pw) and os.path.exists(pc)):
                print(slug, 'sem cache wide/core'); continue
            with rasterio.open(pw) as c:
                wide = c.read(); trw = c.transform; crs = c.crs
            with rasterio.open(pc) as c:
                core = c.read(); trc = c.transform
            side = os.path.join(CACHE, slug + '-wide.json')
            info = json.load(open(side)) if os.path.exists(side) else {}
            tile_wide(slug, wide, trw, core, trc, crs, info.get('scene'), info.get('datetime'),
                      wide_km or info.get('wide_km') or 8.0, core_km or info.get('core_km') or 2.5)
        sys.exit(0)
    for slug in (args or ['pocos-de-caldas']):
        bake(slug, fetch_only=fetch_only, tile_only=tile_only, radius_km=radius)

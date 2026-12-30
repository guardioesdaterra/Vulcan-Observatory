#!/usr/bin/env python3
"""
Vulcão Áudio — tema AMOLED "Vulcanic" para o Wavacity.

O Wavacity (porta do Audacity para o navegador) desenha toda a interface com
imagens e cores compiladas dentro do .wasm: quatro caches de tema (classic,
dark, light, high-contrast), cada um um PNG de 440x836 com os ícones e uma
grade de amostras de cor no rodapé.

Este script:
  1. extrai os quatro caches do .wasm de origem;
  2. recolore o cache escuro para a paleta AMOLED do vulcao.org;
  3. grava esse mesmo cache recoloreado nos quatro lugares, então a interface
     fica AMOLED em qualquer tema escolhido;
  4. devolve os PNGs ao .wasm com o MESMO tamanho em bytes (preenchendo com um
     chunk tEXt), para não deslocar nenhum segmento de dados.

Uso:  python3 theme.py <wasm-original> <wasm-saida>
"""
import sys, zlib, struct, io
from PIL import Image

WASM_OFFSETS = [16327690, 16387028, 16442464, 16500716]  # classic, dark, light, high-contrast

# Paleta do vulcao.org (AMOLED): preto puro + laranja vulcânico.
BG        = "#000000"
SURFACE   = "#0b0a09"
PAPER     = "#17100d"
INK       = "#f5efe8"
MUT       = "#d4cdc0"
HAIR      = "#3f3029"
ORANGE    = "#ff5b00"
ORANGE_T  = "#ff784f"
AMBER     = "#ffa040"

# cor no tema escuro do Wavacity -> cor AMOLED
MAP = {
    "2e3236": BG,        # Blank
    "343b4e": SURFACE,   # Unselected
    "525d7d": "#3a1f0a", # Selected
    "7373e5": ORANGE,    # Sample (forma de onda)
    "a00a0a": "#ff3b30", # Sample2
    "236e23": "#1f8f4a", # Sample3
    "000000": "#000000", # Sample4 / DragSample
    "f8fcdd": "#ffe0c2", # SelSample
    "7e7e80": "#4a453f", # MuteSample
    "9898ed": "#ffb27a", # Rms
    "e65050": "#ff5b3a", # Rms2
    "4bc84b": "#3ddc84", # Rms3
    "646464": "#4a4a4a", # Rms4
    "9b9b9d": "#5a544d", # MuteRms
    "2f353b": "#0d0b09", # AboutBackground / Light
    "f0f5fa": INK,       # TrackPanelText / LabelTrackText / TimeFont / ClipNameText
    "677ce4": ORANGE,    # MeterPeak / EnvelopeColour / TrackFocus / ProgressDone
    "ef476f": "#ff476f", # MeterInputPen/Brush / RecordingBrush / Clipped
    "ff4c76": "#ff6b8f", # MeterInputRMSBrush
    "ff3535": "#ff2d2d", # MeterInputClipBrush / MeterOutputClipBrush
    "ff9999": "#ffb3b3", # MeterInputLightPen
    "993d3d": "#7a2a2a", # MeterInputDarkPen
    "18a999": "#14b8a6", # MeterOutputPen/Brush
    "1ab8a6": "#1fc7b3", # MeterOutputRMSBrush
    "99ff99": "#b6ffb6", # MeterOutputLightPen
    "3da43d": "#2e7a2e", # MeterOutputDarkPen
    "404040": "#0a0a0a", # MeterBackground / EffectListItemBackground / Spectro1
    "0000ff": ORANGE,    # AxisLines
    "6e6edc": "#8a4a1a", # GraphLines
    "00ff00": AMBER,     # ResponseLines
    "8c3cbe": "#ff7a00", # HzPlot
    "c83296": "#ff9a40", # WavelengthPlot
    "303030": BG,        # EnvelopeBackground
    "a0aad2": "#2a1f18", # MuteButtonActive
    "b4b4b9": "#241a12", # MuteButtonVetoed
    "14151a": ORANGE,    # CursorPen / PlaybackPen
    "f7b6b6": "#ff8a8a", # RecordingPen
    "f8f8f9": "#ffd9b3", # PlaybackBrush
    "c4c4c4": "#d8c7b8", # RulerRecordingBrush
    "808080": "#241a12", # RulerRecordingPen / MidiZebra / face de botão do wx
    "be8181": "#b06a5a", # RulerPlaybackBrush
    "b0001c": "#ff3b2f", # RulerPlaybackPen
    "191f24": BG,        # TimeBack / TimeHours
    "484f57": "#241206", # TimeBackFocus / SliderLight/Main/Dark
    "15181b": BG,        # LabelTextNormalBrush
    "606060": "#3a352f", # LabelUnselectedBrush
    "8b8571": "#5a3a18", # LabelSelectedBrush / SyncLockSel / Spectro1Sel
    "bb8b48": AMBER,     # SnapGuide
    "292e33": SURFACE,   # TrackInfo / Medium / LoopNotEnabled / TimelineRulerBackground
    "434857": "#241206", # TrackInfoSelected
    "44494f": "#1f1a16", # Dark
    "9c9a94": "#7a6a58", # LightSelected
    "8e8875": "#5a4a38", # MediumSelected
    "505050": "#2a2520", # DarkSelected
    "9295a6": "#8a7f72", # MuteClipped / RulerSelected / Grabber
    "dddee4": MUT,       # ProgressNotYet / GraphLabels
    "555a72": "#2a1a10", # BlankSelected
    "23272b": BG,        # TrackBackground / BeatFillStrongBrush
    "ffff14": "#ffb266", # SpectroBackground / FocusBox / TrackNameText
    "6a6a6a": "#4a443e", # ScrubRuler
    "3c3c98": "#6a3a10", # MidiLines
    "7fbeff": "#ffa060", # TextNegativeNumbers
    "4c99ff": "#ff8a2a", # Spectro2
    "e519e5": "#ffb040", # Spectro3
    "ff0000": ORANGE,    # Spectro4
    "ffffff": "#fff1e0", # Spectro5 / ClipAffordanceStroke
    "3974bf": "#b05a10", # Spectro2Sel
    "ac13ac": "#c07a20", # Spectro3Sel
    "bf0000": "#a03a00", # Spectro4Sel
    "bfbfbf": "#d8c8b8", # Spectro5Sel
    "636a79": "#6a5a4a", # ClipAffordanceOutlinePen
    "404966": "#241206", # ClipAffordanceUnselectedBrush
    "505b80": "#3a1f0a", # ClipAffordanceSelectedBrush
    "636b85": "#4a3a2a", # ClipAffordanceButton
    "b7cae2": "#ffd9b3", # LabelTrackTextSelection
    "a4b0ef": "#ffcfa0", # ClipNameTextSelection
    "fedfb2": "#ffd9a0", # DropHintHighlight
    "6b6b6b": "#3a352f", # EffectListItemBorder
    "373b40": "#1a1512", # BeatSeparatorPen
    "3a3f42": "#1f1a16", # BarSeparatorPen
    "272b2f": "#050505", # BeatFillWeakBrush
    "3c445a": "#241206", # BeatFillStrongSelBrush
    "40485d": "#1a0f08", # BeatFillWeakSelBrush
    "4a4d59": "#3a2410", # LoopEnabled
    "a0a0a0": "#2a1f18", # botões/realces de sistema
    "d6d6d6": "#17100d",
    "969696": "#3f3029",
}
def _rgb(v):
    return tuple(int(v.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))


MAP_RGB = {_rgb(k): _rgb(v) for k, v in MAP.items()}
KEEP = {(1, 1, 1), (242, 176, 39)}  # fundo vazio e separadores da grade


def escurecer_areas_claras(im: Image.Image, limiar=180, kernel=9) -> Image.Image:
    """Escurece blocos claros grandes (faces de botão que vêm como imagem),
    preservando glifos e ícones finos: a máscara passa por erosão/dilatação."""
    from PIL import ImageFilter
    rgba = im.convert('RGBA')
    r, g, b, a = rgba.split()
    cinza = Image.new('L', rgba.size)
    px = rgba.load()
    m = cinza.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            pr, pg, pb, pa = px[x, y]
            if pa > 55 and pr > limiar and pg > limiar - 10 and pb > limiar - 15 and abs(pr - pb) < 24:
                m[x, y] = 255
            else:
                m[x, y] = 0
    # remove traços finos, mantém blocos
    mask = cinza.filter(ImageFilter.MinFilter(kernel)).filter(ImageFilter.MaxFilter(kernel))
    mp = mask.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            if mp[x, y] > 128:
                pr, pg, pb, pa = px[x, y]
                # mantém a variação relativa, mas em nível de preto do Vulcão
                f = min(1.0, pr / 255.0)
                px[x, y] = (int(20 + 18 * f), int(15 + 14 * f), int(11 + 11 * f), 255)
    return rgba


def recolour(im: Image.Image) -> Image.Image:
    """Mapeia as cores da paleta e gira azul/violeta dos ícones para o laranja."""
    out = im.copy()
    px = out.load()
    cache = {}
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            rgb = (r, g, b)
            if rgb in KEEP:
                continue
            if rgb in cache:
                px[x, y] = cache[rgb] + (a,)
                continue
            new = MAP_RGB.get(rgb)
            if new is None:
                new = shift_hue(rgb)
                cache[rgb] = new
            px[x, y] = new + (a,)
    return out


def shift_hue(rgb):
    """Azul/violeta -> laranja, mantendo saturação e brilho; o resto fica."""
    import colorsys
    r, g, b = [v / 255.0 for v in rgb]
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    deg = h * 360.0
    if s > 0.12 and 190 <= deg <= 300:
        nr, ng, nb = colorsys.hsv_to_rgb(30 / 360.0, min(1.0, s * 1.05), v)
        return (round(nr * 255), round(ng * 255), round(nb * 255))
    return rgb


def png_bytes(im: Image.Image, level=9) -> bytes:
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True, compress_level=level)
    return buf.getvalue()


def pad_png(data: bytes, target_len: int) -> bytes:
    """Acrescenta um chunk tEXt de preenchimento para bater o tamanho exato."""
    if len(data) > target_len:
        raise SystemExit(f"PNG ficou {len(data)} bytes, maior que o alvo {target_len}")
    need = target_len - len(data)
    if need == 0:
        return data
    if need < 20:
        raise SystemExit("folga pequena demais para um chunk")
    payload_len = need - 20
    body = b"Comment\x00" + b"Vulcao Audio AMOLED"[:payload_len].ljust(payload_len, b" ")
    chunk = struct.pack(">I", len(body)) + b"tEXt" + body + struct.pack(">I", zlib.crc32(b"tEXt" + body) & 0xFFFFFFFF)
    return data[:-12] + chunk + data[-12:]  # antes do IEND


def main():
    src, dst = sys.argv[1], sys.argv[2]
    wasm = bytearray(open(src, "rb").read())
    sizes = []
    for off in WASM_OFFSETS:
        end = wasm.find(b"IEND", off) + 8
        sizes.append((off, end - off))
    dark_off, dark_len = sizes[1]
    dark = Image.open(io.BytesIO(bytes(wasm[dark_off:dark_off + dark_len]))).convert("RGBA")
    themed = recolour(dark)
    themed = escurecer_areas_claras(themed)
    base = png_bytes(themed)
    print("PNG do tema:", len(base), "bytes")
    for off, length in sizes:
        png = pad_png(base, length)
        assert len(png) == length
        wasm[off:off + length] = png
        print(f"  patch @{off} ({length} bytes) ok")
    open(dst, "wb").write(bytes(wasm))
    themed.save("theme/vulcao-amoled.png")
    print("gravado:", dst)


if __name__ == "__main__":
    main()

# Rebuild do Wavacity a partir do fonte (para o que a casca não alcança)

Fonte clonado em `/workspace/wavacity-src2` (github.com/ahilss/wavacity, commit a91f67d, 144 MB).

## O que o build pede

`build_emscripten.sh` não compila nada sozinho: ele espera um SDK já montado em
`$WAVACITY_ROOT_DIR/sdk` e um prefixo com as portas webports compiladas.

Sequência do script:

1. `emscripten/tools/env.sh` monta o ambiente e exige `--isolated`.
2. `preflight.py` valida o SDK.
3. `bin/webports --from-source install` para: zlib, expat, libid3tag, flac, lame,
   rapidjson, mpg123, libogg, opus, opusfile, libvorbis, libsndfile, wavpack,
   ffmpeg, soundtouch, soxr, portaudio, **wxwidgets-wasm**.
4. `emscripten/libs/wxwidgets-wasm/prepare-config.sh` e `check-wx.py`.
5. `webports install wavacity`, depois `make -j8` no app e `deploy.sh --package-only`.

## Custo real

- emsdk + 18 portas compiladas do zero, incluindo ffmpeg e wxWidgets para wasm:
  horas de compilação e vários GB de download.
- Esta máquina não tem `emcc` nem o SDK; não é um rebuild de minutos.
- O `setup-sdk.py` do upstream aborta fora de macOS arm64 com pepper_49 recuperado.

## Caminho alternativo até o rebuild existir

O que a casca resolve (cores de fundo, botões, barras, diálogos, texturas,
níveis de preto) já está em `vulcao-chrome.js`.

O que só o rebuild resolve, com evidência medida:

- Silenciar / Solo / Efeitos: face cinza (135,126,121). Não passa por fill,
  fillRect, fillText, drawImage, createPattern nem gradiente que eu consiga
  interceptar; não vem da imagem de tema remendada no wasm.
- Nome da faixa e rótulos de régua: sem nenhuma chamada fillText com o texto;
  trocar o mapeamento de cor do tema e reconstruir o wasm não moveu o pixel.
- Relógio grande, medidores por canal, mixer, cabeçalho de faixa enxuto:
  dependem de estado interno do app.

## Ordem sugerida quando houver SDK

1. `Theme.cpp`: subir o contraste de TrackNameText e dos rótulos de régua.
2. `TrackPanel`: cores dos botões Mute/Solo/Effects pelo tema, não pelo sistema.
3. Expor no JS: posição do cursor, seleção (início/fim/duração), nível por canal.
4. Com esses dados, a casca desenha relógio grande, medidores e mixer.

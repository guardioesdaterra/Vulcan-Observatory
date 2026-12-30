# Créditos e licença — VULCÃO ÁUDIO

Este app é o **Wavacity**, o Audacity portado para o navegador com Emscripten,
com a casca e o tema do Observatório do Vulcão.

- Wavacity: https://wavacity.com/ — código em https://github.com/ahilss/wavacity
  (release 0.9.6, engine do Audacity 3.7.9, Emscripten 4.0.5).
- Audacity®: https://www.audacityteam.org/ — "Audacity" é marca da Audacity Team.
  O Wavacity não é afiliado nem endossado pela Audacity Team.

Licença: o projeto é software livre sob GNU GPL. O texto completo e a lista de
exceções por arquivo estão em `LICENSE.txt` (herdado do upstream); na prática, a
maior parte dos arquivos é GPL v2 ou posterior e o conjunto é distribuído sob
GPL v3. Este build redistribui o binário compilado do upstream; o código-fonte
correspondente é o do repositório acima, no commit usado na release 0.9.6.

O que este repositório acrescenta ao upstream:

- `theme.py` — recolore os caches de tema embutidos no `.wasm` para a paleta
  AMOLED do vulcao.org, preservando o tamanho em bytes do binário.
- `site/` — a casca HTML/CSS (tela de carregamento, textos em português).
- `_headers` — os cabeçalhos de isolamento de origem exigidos pelas threads de
  WebAssembly.

Nenhum dado do usuário sai do navegador: o app não envia áudio para servidor
nenhum e este build removeu o Google Analytics, o Amplitude e o repórter de
crash do upstream.

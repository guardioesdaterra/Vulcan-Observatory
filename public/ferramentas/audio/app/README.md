# VULCÃO ÁUDIO — nossa versão do Wavacity

Editor de áudio multipista do Observatório do Vulcão, no navegador. É o
[Wavacity](https://wavacity.com/) — o Audacity portado para WebAssembly — com a
casca e o tema AMOLED do vulcao.org.

- Upstream: https://github.com/ahilss/wavacity (branch `master`, release 0.9.6)
- Licença: GNU GPL v2 (ver `LICENSE.txt`, herdada do upstream)
- Sem telemetria: o build publicado não carrega Google Analytics, Amplitude nem
  o repórter de crash do upstream.

## O que muda em relação ao upstream

1. **Tema AMOLED "Vulcanic".** O Wavacity desenha toda a interface num canvas:
   as cores e os ícones vêm de quatro PNGs de tema (440x836) compilados dentro
   do `.wasm`. `theme.py` extrai esses PNGs, recolore o cache escuro para a
   paleta do vulcao.org (preto puro, laranja #ff5b00) e devolve o mesmo PNG aos
   quatro lugares com **exatamente o mesmo tamanho em bytes**, para não deslocar
   nenhum segmento de dados do binário.
2. **Casca nova** (`site/index.html`, `site/css/wavacity_0.9.6.css`): tela de
   carregamento AMOLED, texto em português, crédito GPL v2 e link de volta ao
   vulcao.org.
3. **Interface em português** sem traduzir nada: o app segue o idioma do
   navegador e o build já embute os catálogos (`locale/pt`).

## Como regerar o pacote

```bash
bash build.sh          # baixa o upstream 0.9.6, aplica o tema e monta dist/
```

`dist/` é o que vai para o site, em `public/ferramentas/audio/app/`.

## Servidor: cabeçalhos obrigatórios

O app usa threads de WebAssembly (`SharedArrayBuffer`), então **só funciona com
o documento isolado**:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Sem isso o app mostra "Navegador sem suporte". No Cloudflare isso é uma
Transform Rule (Modify response header) para `/ferramentas/audio/app/*`; num
Cloudflare Pages, o `dist/_headers` já resolve. E o app precisa abrir como
documento de topo: dentro de um iframe de página não isolada o
`SharedArrayBuffer` continua indisponível.

## Integração com o DJ-VULCÃO

O DJ abre o editor num link (`vulcao.org/ferramentas/audio/app/`) e manda o
arquivo gravado por download, porque o editor é outro documento isolado. Ver
`INTEGRACAO-DJ.md`.

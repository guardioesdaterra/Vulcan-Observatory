# miniPaint · build do Observatório do Vulcão

Base: `VulcanObservatory/miniPaint` (fork público de `viliusle/miniPaint` 5.0.1, MIT).
Branch de trabalho: `vulcan/theme-header-plugins` (estado atual: daa47cc).

## O que mudou

1. **Tema "Vulcanic"** (`src/css/vulcan.css`, `src/js/config.js`)
   - AMOLED `#0b0a09`, laranja `#ff4b1f` / `#ff7847`, verde `#2fbf6b`, texto `#efeae2`.
   - Painéis de vidro (blur) no menu, submenu, barras laterais e popups; cantos arredondados, sem cinza chapado.
   - Entra como **primeiro** tema da lista, então é o padrão; continua no seletor de Configurações.
   - Tema claro continua funcionando; o header fica preto nos dois (regra do site).

2. **Header do Observatório dentro do app** (`index.html`, `src/css/vulcan.css`, `src/js/core/vulcan-header.js`)
   - Barra preta de 58px (52px no celular) com marca do vulcão, "Observatório do Vulcão", "Ferramentas / miniPaint", botões de Plugins, Atalhos, tema e atalho para `/ferramentas/`.
   - O editor é empurrado para baixo (`body`, `.wrapper`, `.main_menu` e `.mobile_menu`), então nada fica coberto.
   - O app passa a ser o dono do topo da página: **o header do site precisa sair dessa rota** (ver abaixo).

3. **Motor de plugins e scripts** (`src/js/core/plugin-manager.js`, `src/js/modules/tools/plugins.js`)
   - API pequena e estável (`api.command`, `api.export_file`, `api.layers.add_image`, `api.dialog`, `api.set_swatches`, ...).
   - Menu **Ferramentas > Plugins** lista, roda e instala plugins por URL.
   - Quatro plugins embutidos (`src/js/plugins/`): Exportar para o Vulcão, Paleta da imagem, Pixel art, Marca do Observatório.

4. **Idioma**: `config.LANG = 'pt'` (o site é em português; o seletor de idiomas continua em Ferramentas > Idioma).

## Deploy

O conteúdo de `app-deploy.zip` substitui os arquivos de `public/ferramentas/minipaint/app/`
(no zip estão `index.html`, `bundle.js`, os `*.bundle.js` e `images/`).
Os `*.wasm` e `*.onnx` ficaram de fora porque já estão publicados e não mudaram
(nomes com hash conferidos no site: `ae86c793c46ed060a6f3.wasm`, `4d9c0a1afef994fa383f.wasm`,
`465f1e43d2985beb67e2.onnx` respondem 200). Chunks antigos que sobrarem são inofensivos.

## Mudança necessária do lado do site (uma linha no ToolFrame)

Enquanto a página continuar renderizando o header do site, vão aparecer **dois** headers.
Para `/ferramentas/minipaint/`: esconder o header do site nessa rota e zerar o offset do iframe
(`--tf-top: 0`). A ordem do dono (28/12, 23:20) é uma barra só, integrada, com o dock escondido.

## Testes

- `tools/vulcan/test-plugins.mjs`: roda os 4 plugins pelo diálogo e confere camadas novas,
  paleta nos swatches e download de `vulcao-1080x1350.jpg` (1080x1350, 26 KB). Passou, sem erro de console.
- `tools/vulcan/shots.mjs`: prints em 1280x800 e 390x844, tema claro, menu aberto, diálogo de plugins.
- `tools/vulcan/feature-shots.mjs`: prints da marca d'água e do pixel art.
- Nenhum erro de console nas execuções; header 58/52px, menu e editor sem sobreposição.

## Licença

miniPaint continua MIT, com crédito em **Ajuda > Sobre** e `MIT-LICENSE.txt` intacto.
Nada foi aberto no projeto original: sem issues, sem PRs. O fork é o da org `VulcanObservatory`.

## Rollback

Voltar os arquivos anteriores de `public/ferramentas/minipaint/app/` (index.html + bundle).
O app não guarda estado no servidor: plugins ficam no `localStorage` do navegador.


## Rodadas seguintes (29/12)

4. **Camadas de ajuste** (`src/js/modules/layer/adjustment.js`, menu Camada)
   - Alem das cinco originais, Inverter e Posterizar entram como camadas de ajuste.

5. **Vidro e profundidade** (`src/css/vulcan.css`)
   - Paineis, popups e barras com blur, borda de 1px e sombra propria; nada de cinza chapado.
   - Mesma paleta do tema: a mudanca e material e profundidade, nao cor.

6. **Celular: redesenho, nao encolhimento** (`src/js/core/vulcan-header.js`, `src/css/vulcan.css`)
   - Dois docks: abas de menu em cima (Ferramentas, Editar, Imagem, Camada, Mais) e familias de ferramentas embaixo (Selecionar, Pintar, Desenhar, Retocar, Ajustar).
   - As gavetas abrem ACIMA do dock, em grade de 3 colunas, com titulo e botao de fechar.
   - Toda ferramenta tem familia: nada fica inacessivel sem o botao "Todas" (removido a pedido).
   - Pilula de opcoes contextual acima do dock, com o nome da ferramenta ativa; some quando a ferramenta nao tem controles.
   - Documento ajustado a tela ao abrir; grade de pontos atras da tela para a area vazia nao virar preto chapado.
   - Rotulos em portugues para 27 ferramentas que apareciam em ingles.

7. **Paineis e dialogos redimensionaveis** (desktop)
   - Paineis flutuantes arrastaveis e redimensionaveis, tamanho lembrado entre sessoes.

8. **Novos filtros** (`src/js/modules/effects/`)
   - Distort: Bulge/Pinch, Sphere, Ripple, Wave, Polar Coordinates.
   - Offset e nitidez: High Pass, Offset, Minimum/Maximum. Mais Vibrance.

9. **Secao Assets** (`src/js/modules/assets/browser.js`, menu Ferramentas)
   - Uma busca so, com abas por biblioteca: Iconify, OpenMoji, Openverse, Wikimedia Commons, Cleveland Museum of Art, NASA Images, The Met.
   - Cada card mostra a licenca daquele item; filtro "sem credito obrigatorio"; inserir cria camada e mostra a linha de credito.
   - Fontes, termos e o que ficou de fora: `ASSET-SOURCES.md`.


10. **Redimensionamento por costura (liblqr em WebAssembly)** (`src/js/modules/image/seam_carve.js`, `src/js/libs/lqr/`, `tools/lqr-wasm/`)
   - Imagem > Redimensionar por costura remove as colunas de menor energia, entao o assunto da foto nao e espremido.
   - A liblqr (LGPL-3.0, Copyright (c) 2007-2009 Carlo Baldassi) foi compilada com emscripten 7.0.5 para um modulo ES de 42 KB com o wasm embutido, e carregada como modulo separado. Fontes, ponte em C e o shim de glib ficam em tools/lqr-wasm/; o aviso de copyright esta la e em Ajuda > Sobre.
   - Medido: 400x300 para 320x300 em 48 ms, com o circulo da imagem de teste ainda redondo.

11. **Python no app** (`src/js/modules/tools/python.js`, `src/js/libs/gimp-compat.js`)
   - Ferramentas > Python: console com editor, roda scripts com Pillow e numpy via Pyodide, sobre a camada ativa.
   - Modo GIMP (pdb): camada de compatibilidade com o Python-Fu classico, sobre Pillow. Roda plugins reais simples, como o photofy.py (CC BY 3.0); nao roda plugin com dialogo GTK, com GEGL de verdade, nem Python-Fu do GIMP 3.

12. **Secao Assets e prateleira de plugins** (`src/js/modules/assets/browser.js`, `src/js/modules/tools/plugins.js`)
   - Assets: uma busca so, com abas por biblioteca e a licenca de cada item no card. Fontes e termos em ASSET-SOURCES.md.
   - Plugins: cards com Rodar e ativo, instalar de URL, bottom sheet no celular.

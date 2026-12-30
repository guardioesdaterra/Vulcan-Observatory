# miniPaint do Observatório — mudanças

Registro do que muda a cada build publicado em `/ferramentas/minipaint/`.

## v-373cc7c

- Ferramentas > Python: painel que roda um script na camada ativa com Pyodide (Pillow e numpy) e
  devolve o resultado como camada nova, com histórico. Modo GIMP opcional com o shim de gimpfu.
- API do editor exposta ao Python (doc, layers, sel, gegl) e correção do await de topo
  (PyCF_ALLOW_TOP_LEVEL_AWAIT), então um plugin colado roda sem erro de sintaxe.
- O log do painel acrescenta em vez de sobrescrever: dá para ver todas as linhas do script.
- A procura do runtime do Pyodide só aceita resposta que seja JSON de verdade, então um host que
  devolve HTML com 200 (fallback de SPA) não engana mais o painel e ele cai no CDN.
- Espera as fontes carregarem antes de montar o texto do quadro (Board), sem trocar de fonte na tela.
- Espelho do runtime do Pyodide em pyodide/ (17 MB), então o primeiro Rodar não depende de CDN.

## v-ee4ede3

- Botão Photopea no cabeçalho, só no modo raster, abrindo /ferramentas/photopea/ na mesma aba.
- SOURCES exportado como módulo em src/js/modules/assets/browser.js, para o quadro (Excalidraw) reusar os adapters de Assets.
- Fontes do Excalidraw incluídas em fonts/ (Assistant, Excalifont, Nunito e as demais), que faltavam no pacote do build.

## v-7e78f12

- Menu "Mais" sem estourar a barra, com o popup visível.
- Chip com seta, popup em folha de vidro e interruptores sem o X branco herdado.

## v-7f6b8b0

- Interruptores sem borda herdada, botão de opção com ponto laranja e sem anel, campos numéricos com
  arrastar e setas integradas.
- Barra de menus com canto arredondado e a janela Redimensionar já preenchida com o tamanho atual.

## v-a88ddbe

- Modo claro do editor texturizado: superfícies em creme com grão, tons diferentes por superfície, filtro
  claro mantendo o laranja da marca.
- Diálogos claros com superfície creme e sem a linha branca nos interruptores e botões de opção.

## v-c178cd58

- Barra de opções conferida ferramenta a ferramenta, interruptores do tema nos diálogos e remoção da
  marca duplicada no canto esquerdo da barra.

## v-ef2294fa

- O indicador do arrastar em campo numérico passou para dentro do campo, sem ser cortado pela barra, e as
  setinhas nativas do campo ficam escondidas.

## v-30952647

- Todos os selects do editor passam a usar o mesmo componente de seleção do site: chip com seta, menu com
  animação, pílula que desliza, marcação laranja, teclado completo. O menu abre fora da barra para não ser
  recortado.
- Campos numéricos com arrastar para mudar o valor: 14 campos, Shift multiplica por 10, Alt reduz a 0,1,
  Esc cancela.

## v-939030c1

- Cabeçalho no estilo macOS: marca à esquerda, menus na sequência e breadcrumb com as ações à direita.
- Assets: botão de expandir agrupado ao de fechar, com os círculos em 32px.
- Caixas de seleção e botões de opção próprios do tema, com halo laranja quando marcados.

## v-c2c06dc1

- Cabeçalho integrado: cabeçalho do site, linha de menu e barra de atributos formam uma superfície única,
  com uma linha só embaixo do bloco inteiro.

## v-c862f037

- Modo claro do editor corrigido de verdade: a barra de menu reserva a própria linha (padding no lugar
  da margem negativa), então menu e barra de ferramentas não se sobrepõem.
- Documento vazio no modo claro aparece branco, e a doca inferior no celular volta para dentro da tela.

## v-40b8c5ae

- Arrastar e soltar do painel Assets para o canvas: o item entra como nova camada centralizada no ponto
  da soltura, com 45% do maior lado do documento e proporção mantida. O clique continua como antes.
- gl-bridge com as primeiras operações reais: box blur e ajuste de brilho, contraste e saturação.
  Matriz de cobertura em `tools/gl-bridge/README.md`.

## v-e447b6ff

- Modo claro completo: o cabeçalho do editor usa paleta clara explícita e a área do canvas tem fundo
  próprio, então um documento vazio não aparece como bloco preto.

## v-00554902

- Modo claro: o editor passa a seguir o seletor de tema do site. As cores da interface são invertidas
  sobre as mesmas variáveis do tema Vulcan e as mídias (imagens, vídeos, canvas, miniaturas de Assets)
  voltam às cores reais.
- Assets em painel lateral fixo, com miniatura de espaço reservado pelo nome do arquivo.
- Detecção automática do modo GIMP (pdb) no console Python.
- Base do gl-bridge (babl em wasm) em `tools/gl-bridge/`.

## v-691a36c3

- Pyodide carregado sob demanda: nenhuma requisição a `/pyodide/` ao abrir o editor ou o painel Python.
  A primeira execução baixa os arquivos locais; as seguintes reaproveitam o runtime.
- Espelho local do Pyodide em `pyodide/` (sem CDN).

## v-92c7cb88

- Assets como painel lateral (quarta coluna da grade, 320px) com alternância pelo cabeçalho.

## v-4cff1236

- Prateleira de plugins e filtros Distort, Min-Max e Vibrance.

## Caminho

Cada build fica em `/ferramentas/minipaint/v-<build>/` e `app/index.html` redireciona para o build atual.

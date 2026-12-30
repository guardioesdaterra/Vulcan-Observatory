# Casca do editor: onde cabem os próximos painéis

O app (Wavacity compilado) desenha dentro de um canvas único. A casca do Vulcão
é HTML/CSS em volta dele. Todo painel novo entra na casca, nunca dentro do canvas.

## Estrutura atual (index.html)

```
#app-bar      barra fixa do topo: marca + grupos de botões (Abrir | DJ, Ferramentas | tela cheia)
#giro-dica    aviso de girar o telefone (só em retrato estreito)
#main-window  container do canvas do app
#window-container  janelas flutuantes do próprio app (diálogos, menus)
```

`vulcao-chrome.js` cuida das cores, texturas e níveis de preto dentro do canvas.

## Onde entram os painéis

Duas docas reservadas, fora do canvas:

- `#dock-dir` — coluna à direita, 280 px, recolhível. Para lista de arquivos
  abertos (ocenaudio), medidores por canal (REAPER), inspetor de seleção.
- `#dock-baixo` — faixa inferior, 180 px, recolhível. Para mixer (Ardour),
  marcadores e automação.

Cada painel é um `<section class="painel" data-painel="nome">` dentro da doca,
com um botão de alternância na barra do topo. Abrir/fechar só muda
`body[data-dock-dir="aberto"]`; o CSS cuida do resto e o canvas se reajusta
sozinho porque `#main-window` usa `right: var(--dock-dir-largura)`.

## O que cada painel precisa de dado

| Painel | Origem do dado | Caminho |
| --- | --- | --- |
| Lista de arquivos abertos | nome, formato, duração, taxa | shell: lê do `<input type=file>` e do `AudioContext`/decodificação própria, ou do app se expuser estado |
| Relógio grande e seleção | posição do cursor, início/fim/duração | só o app sabe: precisa de hook no wasm (rebuild) ou leitura do canvas |
| Medidores por canal | nível de saída em tempo real | `AudioContext` da casca não vê o áudio do wasm: precisa de rebuild ou de um AnalyserNode exposto |
| Mixer | volume/pan por faixa | estado interno do app: rebuild |
| Marcadores | lista de pontos no tempo | shell pode manter a lista, mas aplicar no áudio exige o app |

Regra: painel que só mostra o que a casca já sabe entra hoje; painel que depende
de estado interno espera o rebuild do wasm (emscripten + wxWidgets).

## Cores e níveis (manter)

```
--vo-n0 #000000  fundo
--vo-n1 #0d0b09  barras e docks
--vo-n2 #17100d  botões e painéis
--vo-n3 #1f1611  hover / estado ativo
--vo-o  #ff5b00  acento
--vo-ink #f5efe8 texto
--vo-mut #d4cdc0 texto secundário
```

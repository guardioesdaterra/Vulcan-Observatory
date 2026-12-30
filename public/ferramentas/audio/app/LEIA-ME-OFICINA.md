# Editor de áudio do Vulcão — tela de carga com progresso real + EQ que preenche o frame

## 1. "Carregando o editor..." sem informação (corrigido)

Antes: a tela mostrava só `Carregando o editor...` (e depois `Running...`) até o wasm de 23,3 MB
e os 6,3 MB de recursos chegarem. Nenhum byte, nenhum %, nenhuma saída de erro.

Agora (`index.html`): a casca da página pinta na hora e a carga mostra, passo a passo,
- o que está baixando (motor / recursos), com **MB de MB, %, velocidade e ETA**;
- quatro passos com estado: isolamento de áudio, motor, recursos, início do motor;
- **erro com o motivo e botão "Tentar de novo"** (o que já baixou fica guardado);
- os 30 MB vão para o Cache Storage (`vulcao-audio-v1`): **a segunda visita não baixa de novo**.

Medido em Chromium, 390x844, servidor local:
- primeira visita: primeiro texto com bytes em ~0,7 s; editor pronto em **1,4 s** (antes: 2,5 s+ e nenhum byte na tela)
- segunda visita (cache): editor pronto em **1,07 s**, sem baixar os 30 MB
- os scripts da casca agora são `defer`: o HTML e a tela de carga aparecem antes do JS do editor

## 2. EQ do plugin com altura fixa (corrigido)

No frame do plugin o gráfico parava em ~530 px de 844 (390) e ~480 de 872 (1440), com um vazio
grande embaixo. Agora, em modo plugin, o componente é uma coluna flex que ocupa a altura que o
frame oferece, e o gráfico fica com todo o espaço que sobra.

Medido no modelo do painel (cabeçalho + corpo + rodapé fixo), gráfico em px:

| frame | antes | depois |
|---|---|---|
| 390x844 | 371 | 552 |
| 1440x872 | 384 | 605 |
| 390x190 (deitado) | 260 (estourava o frame) | 98, componente inteiro dentro do frame |

Em frame baixo (`max-height: 300px`) a lista de faixas e os campos secundários saem de cena e
sobra o gráfico + ganho/mix/inverter. A janela grande do editor não mudou.

O componente estica até o fim da caixa que o recebe (descontando rodapé fixo). Se o frame
entregar a caixa com altura automática, o componente mede o espaço livre e se estica até ele;
se o frame já der altura definida, é o CSS que resolve.

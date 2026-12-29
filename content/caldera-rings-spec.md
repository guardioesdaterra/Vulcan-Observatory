# Anéis da caldeira — geometria e estilo

Geometria: `content/caldera-rings.json` (três anéis, 181 pontos cada, ~13 KB).
A mesma geometria serve a página `/vulcan` e os vídeos; nada é recalculado em tempo de execução.

## Como cada linha é traçada

Não é círculo nem elipse, e não é máximo local por azimute (isso saía em zigue-zague entre
cristas paralelas). Cada anel segue uma **curva de nível real** do MDE:

1. Curvas de nível do SRTM (z12, ~35 m/pixel, suavizado com gaussiana sigma 2 px) de 1350 a 1600 m, de 10 em 10.
2. Para a faixa de raio de cada anel, escolhe-se o nível que cobre mais setores.
3. Em cada um dos 180 azimutes, o raio é o ponto de curva mais próximo do raio alvo da faixa.
4. Setores sem curva são interpolados e contados em `sectors_interpolated`.

| anel | raio médio | nível | setores estimados |
| --- | --- | --- | --- |
| interno | 9,3 km | 1350 m | 0 de 180 (0%) |
| médio | 16,9 km | 1350 m | 36 de 180 (20%) |
| externo | 23,7 km | 1350 m | 127 de 180 (71%) |

O anel externo é o mais fraco: a serra não fecha naquele raio, então a maior parte do traço
é interpolação. O interno é medido em todo o contorno.

Contexto geológico (para narração e legenda): dique anelar de tinguaíto do Maciço Alcalino de
Poços de Caldas, ~33 km de diâmetro (Grohmann, Riccomini & Alves 2007; Ellert et al. 1959;
Ulbrich 1984). Expressão morfológica nos quadrantes norte, oeste e sul.

## Estilo (página e vídeo)

De baixo para cima:

| camada | cor | largura | opacidade | nota |
| --- | --- | --- | --- | --- |
| `rings-casing` | `#100b08` | largura do anel + 3 px | 0,42 | blur 2 px, segura a linha sobre serra clara |
| `rings-glow` (só interno) | `#ff2f24` | 18 px | 0,16 | blur 14 px, o destaque do vulcão |
| `rings` interno | `#ff2f24` | 4,0 px | 0,96 | vermelho |
| `rings` médio | `#ff8a5c` | 3,4 px | 0,96 | mistura vermelho/branco |
| `rings` externo | `#f6f4ef` | 3,0 px | 0,96 | branco |

Linha cheia, grossa, sem tracejado. Em 4K multiplicar as larguras por 1,6.

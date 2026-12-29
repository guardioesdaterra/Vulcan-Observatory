# Anéis da caldeira — geometria e estilo

Arquivo de geometria: `content/caldera-rings.json` (GeoJSON-like, 3 anéis, ~13 KB).
A mesma geometria serve a página `/vulcan` e os vídeos: nada é recalculado em tempo de execução.

## Como a linha é traçada

Não é círculo nem elipse. Para cada um dos 180 setores em volta do centro
(`-21.867, -46.572`) o raio do anel é o ponto de **maior elevação** do MDE dentro da faixa
do anel; o raio é depois suavizado circularmente (média móvel de 15 setores) para não
sair em zigue-zague.

- Fonte do relevo: SRTM via AWS Terrain Tiles (terrarium), z12, ~35 m/pixel.
- Suavização do MDE: gaussiana sigma 3 px (~105 m) antes de procurar a crista.
- Faixas de busca: interno 4,5–12 km, médio 12–19,5 km, externo 19,5–30 km.

Cada anel carrega `weak_sectors` e `weak_arcs`: setores onde o relevo **não** tem crista
(proeminência menor que 25 m). Ali a linha é uma interpolação, não uma crista medida.

| anel | raio médio | faixa | setores sem crista |
| --- | --- | --- | --- |
| interno | 8,8 km | 4,5–11,8 km | 17 de 180 (~9%) |
| médio | 13,5 km | 12,0–16,6 km | 4 de 180 (~2%) |
| externo | 22,5 km | 19,5–29,6 km | 1 de 180 (~0,5%) |

## Estilo (página e vídeo)

Ordem de desenho, de baixo para cima:

| camada | cor | largura | opacidade | nota |
| --- | --- | --- | --- | --- |
| `rings-casing` | `#100b08` | largura do anel + 3 px | 0,42 | blur 2 px; é o que segura a linha sobre serra clara |
| `rings-glow` (só o interno) | `#ff2f24` | 18 px | 0,16 | blur 14 px; o destaque do vulcão |
| `rings` interno | `#ff2f24` | 3,6 px | 0,96 | vermelho |
| `rings` médio | `#ff8a5c` | 3,0 px | 0,96 | mistura vermelho/branco |
| `rings` externo | `#f6f4ef` | 2,6 px | 0,96 | branco |

No vídeo, as mesmas larguras valem para 1080p; a 4K, multiplicar por 1,6.
Os anéis nunca são tracejados: o pedido é linha cheia e grossa. Onde `weak_arcs` cobre
mais de 3 setores seguidos, a linha pode ser atenuada para 0,55 em vez de tracejada.

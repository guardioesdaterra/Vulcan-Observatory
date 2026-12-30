
## 6. Celular: limitador, recentes de verdade e MP3/OGG

- **Limitador depois do EQ, ligado por padrão.** Aplicar uma curva com reforço estourava o sinal
  (medido antes: pico +4,1 dBFS, 2065 amostras fora de escala). Agora, ao aplicar, o áudio é
  reduzido para pico em −1 dBFS quando passa disso, com uma caixa "Limitar a −1 dBFS depois de
  aplicar" na folha do equalizador. Medido depois: pico −1,0 dBFS.
- **Recentes que abrem de verdade.** Os últimos áudios abertos ficam guardados no aparelho
  (IndexedDB, até 60 MB por arquivo) e a lista do início abre cada um com um toque. Medido: abrir
  `musica.wav`, recarregar a página, a lista mostra `musica.wav · 1,3 MB · 30/12/2026`, tocar abre
  o editor com os 8,0 s.
- **MP3 e OGG embarcados.** `enc/WasmMediaEncoder.min.js` + `enc/mp3.wasm` + `enc/ogg.wasm`
  (wasm-media-encoders, MIT, aviso de licença em `enc/NOTICE-encoders.md`; o MP3 usa LAME e o OGG
  usa libvorbis, cada um sob sua licença). Codificam no aparelho, nada sobe. Medido num arquivo de
  8,0 s: MP3 com 119 933 bytes começando em `FF 11 61 42` (sincronismo de quadro MPEG) e OGG com
  106 082 bytes começando em `OggS`.
- **Rodapé do componente no celular:** o campo de nome e o botão "Salvar" somem só na folha do
  celular; o seletor de curvas salvas e "Aplicar"/"Apagar" continuam ali, então as curvas salvas
  seguem alcançáveis.
## 7. Celular: tela do editor copiada da referência (3 pistas de verdade)

Estrutura igual à imagem de referência do dono, com a paleta dele no lugar do azul da imagem
(AMOLED preto, acentos laranja e verde) e uma cor automática por pista de áudio.

- barra do topo: menu à esquerda, marca **vulcão** (logo laranja) no centro;
- linha do arquivo: nome do projeto, exportar, ajustes, desfazer, refazer;
- régua de tempo com passo escolhido pela duração (até 7 rótulos) e marcas menores; a cabeça de
  reprodução é um triângulo na régua e uma **linha branca sólida atravessando todas as pistas**;
- cada pista tem cabeçalho em células (chevron na cor da pista, ícone de onda, nome, duplicar,
  fechar) e, à esquerda do desenho, a **coluna com M, S, o volume e o ganho em dB** — a onda fica
  à direita dela, como na imagem;
- a onda é desenhada com pico (translúcido) e miolo RMS (mais claro), então os silêncios aparecem;
- seleção por arrasto com **alças em pílula nos quatro cantos** e as duas bordas;
- ferramentas: Cortar, Dividir, Aparar, Copiar, Colar, FX e Snap (ligado por padrão);
- linha de estado: tempo atual / duração, taxa e medidor de nível andando;
- transporte: início, tocar/pausar, gravar (círculo laranja), parar, repetir;
- abas em português: Editor, Efeitos, Mixer (volume e pan por pista), Exportar.

As três pistas funcionam: tocar mistura todas respeitando M, S, ganho e pan; medir e exportar usam
a mistura; dividir cria uma pista nova com a segunda metade; duplicar copia a pista; acrescentar
pista cria uma vazia (até seis). Cores automáticas na ordem laranja, verde, âmbar, turquesa,
violeta e rosa.


Correções desta rodada, medidas no print de reprodução:
- a **agulha** agora é um único elemento branco contínuo, do triângulo da régua até a última pista
  (antes era desenhada dentro de cada canvas e saía escura);
- a **régua começa no x da onda**, alinhada com a coluna esquerda das pistas, então 0:00, a
  seleção, o toque para posicionar e a agulha usam a mesma origem;
- **altura das pistas em 35% da largura da tela** (≈137 px a 390), na proporção da imagem, com a
  área "acrescentar pista" ocupando só o que sobra em vez de esticar as ondas;
- **régua de 5 em 5 segundos** (com marcas menores) quando o arquivo tem 20 s ou mais, como na
  imagem; em arquivos curtos ela escolhe um passo menor para não ficar com dois rótulos.

Medido a 390x844 com três áudios: pistas `#ff6a00`, `#3ddc84`, `#ffc247`; área das pistas 785 px
sem rolagem; tocar levou o tempo a 00:00.94 de 00:09.00 com a cabeça andando; as sete ferramentas
e as quatro abas respondem. As ondas dos prints são de áudios de teste sintetizados (rajadas com
pausas), feitos só para a comparação.

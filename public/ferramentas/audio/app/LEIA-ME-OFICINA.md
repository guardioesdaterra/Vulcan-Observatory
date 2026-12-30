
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

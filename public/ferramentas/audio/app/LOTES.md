# Lotes de trabalho (spec de features)

Estado em 30/12, 11:41.

## Feito e verificado

**Lote A — medidor de loudness (`site/vulcao-meter.js`)**
- Captura o `AudioContext` embrulhando o construtor antes do app criar o contexto
  (`window.AudioContext` → `Envolvido`), e pendura um `AnalyserNode` em todo nó que
  conecta em `context.destination`.
- Mede LUFS momentâneo (400 ms), curto (3 s), integrado com gating absoluto (-70 LUFS)
  e relativo (-10 LU), e pico de amostra (não true peak: true peak exige
  sobreamostragem 4x, ainda não feito — o rótulo na tela diz "pico").
- Selo "dentro / alto / baixo" contra alvo configurável: Spotify -14, YouTube -14,
  Apple -16, Podcast -16, EBU R128 -23.
- DSP validado fora do navegador (`node -e` com seno de 1 kHz):
  -23 dBFS RMS → -23.04 LUFS · -14 dBFS RMS → -14.04 LUFS.
- Não verificado: leitura ao vivo com áudio tocando (headless não reproduz som).

**Integração com o DJ (verificada 30/12 11:44)**
- WAV de 2 s semeado no IndexedDB como o DJ grava → `?dj-handoff=latest` → arquivo
  entregue ao app e faixa com forma de onda. Registro apagado depois de lido.
- Bytes inválidos (JPEG) → app recusa com diálogo legível; validação intacta.

## Próximos lotes

**Lote B — relatório pós-exportação.** Analisar o Blob exportado com `decodeAudioData`
e mostrar pico, true peak, LUFS-I, LRA, contagem de clipes, DC e % de silêncio.
Risco: interceptar o download. Fazer com `URL.createObjectURL` embrulhado, sem tocar
no caminho de áudio.

**Lote C — monitor (mono, dim -20 dB, polaridade).** Precisa de cadeia no caminho de
áudio: `entrada → (gStereo | splitter→merger mono) → dim → destination`.
Cuidado: se a cadeia quebrar, o app fica mudo e eu não consigo ouvir no headless.
Só entrar com bypass por padrão e teste manual do usuário.

**Lote D — Nyquist.** Plugins carregam (o menu Efeitos lista autores), mas criar um
plugin em tempo de execução com `Module.FS_createDataFile('/plug-ins', ...)` falhou
(erro na chamada; o FS não está utilizável desse jeito). Então .ny novo só entra com
rebuild, embutido no .data. Itens afetados:
fades com 4 curvas, delete com crossfade, strip silence com prévia por labels, de-esser.

**Lote E — lista de arquivos (item 8).** Bloqueado: `Module.FS` não está exposto,
só `FS_create*`. Precisa de rebuild ou de hook que exporte o FS.

**Spike de rebase 3.7.x.** Fonte em `/workspace/wavacity-src2` (a91f67d). Ver
`docs/REBUILD.md`: exige SDK com 18 portas webports + wxWidgets-wasm, horas de build.

**Extras já na casca:** o cartão do arquivo mostra também "Para o alvo: +X dB (Amplify)",
calculado contra o alvo escolhido no medidor. É recomendação, não mexe no áudio.

## O que só o rebuild resolve (medido)

- Silenciar/Solo/Efeitos cinza (135,126,121): não passa por fill, fillRect, fillText,
  drawImage, createPattern nem gradiente.
- Nome de faixa e rótulos de régua: sem chamada fillText com o texto; trocar o mapa de
  cor do tema e reconstruir o wasm não move o pixel.

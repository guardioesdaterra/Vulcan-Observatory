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

## Lote F — Oficina de efeitos (casca), 12:12

`site/vulcao-oficina.js` + botão "Oficina" na barra.

- Nove efeitos em nós nativos do navegador: ganho, corta-graves, corta-agudos,
  compressor, limitador, reverb (convolução com impulso gerado), delay com retorno,
  mono e inversão de polaridade.
- Processa fora da tela (`OfflineAudioContext`), deixa ouvir, baixar em WAV 16 bits
  e devolver ao editor pelo mesmo caminho do DJ (IndexedDB + `?dj-handoff=`).
- Verificado: WAV de teste de 3 s a 44,1 kHz com compressor e +6 dB → resultado de
  258 KB, exatamente 3 s × 44100 × 2 bytes. Painel legível, controles com valor.
- Nada de código de terceiro roda aqui: são nós nativos. Sem risco de origem.

### Plugins de terceiros (WAM / WASM) — plano, ainda não feito

- VST nativo não roda em navegador; o equivalente é Web Audio Modules 2 (WAM) ou
  efeitos compilados para WASM com AudioWorklet.
- Segurança: código de plugin do usuário NUNCA no mesmo contexto do vulcao.org.
  Rodar em iframe com `sandbox="allow-scripts"` sem `allow-same-origin` (origem
  opaca), ou num subdomínio separado, e falar por `postMessage` só com buffers de
  áudio. Sem acesso a IndexedDB, cookies, DOM do editor ou chaves.
- Licenças: aceitar só plugin cujo manifesto declare licença compatível; guardar o
  manifesto e o sha256 do arquivo; nada de redistribuir binário proprietário.

## Lote G — plugins de terceiro no sandbox, 12:13

- `site/plugins/sandbox.html`: iframe com `sandbox="allow-scripts"` (origem opaca),
  sem `allow-same-origin`, sem DOM do editor, sem cookies, sem IndexedDB, sem rede.
  Recebe código, expõe só `registrar({nome, params, processar})` e troca amostras
  por `postMessage`.
- Contrato do plugin: `processar(canais, taxa, params, inicio)` devolve os canais.
  Exemplo em `site/plugins/exemplo-ganho.js` (ganho + teto).
- A Oficina carrega o arquivo .js, pede o manifesto ao sandbox, monta os controles e
  aplica em blocos de 8192 amostras depois da cadeia nativa.
- Verificado com o exemplo: ganho +6 dB sobre 0,4 → pico -2,0 dBFS; com teto em -6 dB
  → pico exatamente -6,0 dBFS. Ou seja, o código do plugin rodou no sandbox e o
  resultado entrou no WAV.
- Limite: isto é um contrato próprio, não é WAM 2 completo. WAM de verdade usa
  AudioWorklet e um protocolo binário; fica para o próximo passo, e o sandbox já é
  o lugar certo para rodar.

## Lote H — sandbox endurecido e envio para o deck, 12:16

Sandbox (`plugins/sandbox.html`):
- CSP no meta: `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval';
  connect-src 'none'` e o resto fechado. Sem rede, sem imagem, sem frame, sem worker.
- Só roda quando está dentro de um iframe E a origem é opaca (teste prático:
  `localStorage` lança SecurityError). Aberto direto, ou enquadrado sem
  `sandbox="allow-scripts"`, ele recusa e não executa nada.
- Handshake por nonce de 128 bits no `#hash`: o sandbox ignora mensagem sem o nonce
  e devolve o nonce em toda resposta. O editor ignora mensagem com nonce diferente.
- Provas: (1) plugin carregado e `fetch('https://example.com')` devolve
  "Failed to fetch"; (2) aberto no topo, o título não muda, ou seja não inicializa;
  (3) enquadrado sem sandbox, responde `{"tipo":"recusado","motivo":"origem não
  opaca..."}`.

Envio para o deck (`enviarParaDeck` em `vulcao-oficina.js`, botões na Oficina e
"→ DJ" na barra):
- Grava em IndexedDB `dj-vulcao-deck` v1, store `takes`, chave `pending`, com
  `{name, mime:'audio/wav', bytes: Blob, size, createdAt, source:'vulcao-editor',
  meta:{deck:0|1}}`, limpando o slot antes.
- Avisa no BroadcastChannel `dj-vulcao-deck` com `{type:'take-ready', id, name}`;
  se o DJ responder `{type:'take-consumed'}`, mostra confirmação; se não, abre
  `/dj/convidado/?dj-take=pending`.
- Verificado: registro gravado com Blob, tamanho 176.444 B para 2 s a 44,1 kHz
  (176.400 + 44 do cabeçalho), deck 1, fonte `vulcao-editor`, e o aviso de pendente.

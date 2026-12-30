<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Filmes do Vulcão · render na sua GPU</title>
    <script type="module" crossorigin src="/assets/index-BBMOEWZO.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-DNSgU7rP.css">
  </head>
  <body>
    <div class="studio">
<header class="top"><b>Vulcão Studio</b><label class="field">
          <span>Projeto</span>
          <select id="project"></select>
        </label>
<div class="transport"><button id="t-start" title="Início">⏮</button><button id="t-prev" title="Quadro anterior">◀</button><button id="play" type="button">Prévia</button><button id="t-next" title="Próximo quadro">▶</button><output id="frame">0</output><label class="vol" title="Volume da narração na prévia"><button id="mute" type="button" aria-pressed="false">som</button><input id="vol" type="range" min="0" max="1" step="0.05" value="1" /></label></div>
<div class="rprog" id="rprog" hidden><div class="rprog-track"><div id="rprog-fill"></div></div><span id="rprog-pct">0%</span><button id="render-cancel" type="button">cancelar</button></div><span id="eta" class="eta"></span><button id="render" class="primary" type="button">Renderizar</button></header>
<aside class="tools" id="tools"><h3>Roteiro do filme</h3><div id="story" class="story"></div>
<div class="story-foot"><select id="add-point"></select><button id="add-stop" class="ghost" type="button">+ parada</button></div>
<div id="guide" class="guide" hidden><div class="guide-head"><button id="guide-toggle" class="guide-toggle" type="button"><b>Primeira vez aqui?</b><span>4 passos</span></button><button id="guide-close" class="x" type="button" title="esconder">×</button></div><ol id="guide-steps"><li data-g="1">Escolha o projeto no topo</li><li data-g="2">Clique numa parada para editar à direita</li><li data-g="3">Aperte Prévia para ver e ouvir</li><li data-g="4">Renderizar gera o MP4 na sua GPU</li></ol></div></aside>
<main class="stage"><div class="frame"><canvas id="out" width="1080" height="1920"></canvas></div></main>
<aside class="insp"><section class="inspector" id="inspector" hidden><h4 id="item-head">Nada selecionado</h4><div id="item-body"></div></section><nav><button data-tab="look" class="on">Visual</button><button data-tab="script">Roteiro</button><button data-tab="cam">Câmera</button><button data-tab="out">Saída</button></nav>
<section data-pane="look"><div id="presets"></div><div id="custom"></div>
<input id="look-name" type="text" placeholder="nome do template"><div class="row"><button id="look-del" hidden>Excluir</button><button id="look-save">Salvar estilo</button><button id="look-exp">Exportar estilo</button><label class="btn">Importar<input id="look-imp" type="file" accept="application/json" hidden></label></div><label class="field">
          <span>Brilho do terreno</span>
          <input id="exposure" type="range" min="0.7" max="2.2" step="0.02" value="1.55" />
        </label></section>
<section data-pane="script" hidden><div class="stops-head">
          <span>Modelo</span>
          <span class="stops-hint">blocos prontos, troca e edita</span>
        </div>
        <select id="tpl" class="tpl"></select>
        <div class="tpl-tools">
          <input id="tpl-name" type="text" placeholder="nome do novo modelo" />
          <button id="tpl-save" class="ghost" type="button">Salvar</button>
          <button id="tpl-del" class="ghost" type="button">Excluir</button>
        </div>

        <div class="stops-head">
          <span>Paradas do tour</span>
          <span class="stops-hint">tempo de cada uma; a voz manda no mínimo</span>
        </div>
        <div id="stops" class="stops"></div>

        <label class="check"><input id="narr" type="checkbox" checked /> Narração (voz na prévia e no MP4)</label>
        <label class="check"><input id="subs" type="checkbox" checked /> Legendas na tela</label>

        </section>
<section data-pane="cam" hidden><label class="field">
          <span>Zoom final</span>
          <input id="zoom" type="range" min="0.25" max="3" step="0.05" value="1" />
        </label><label class="field">
          <span>Parada (ver no quadro)</span>
          <select id="fly"></select>
        </label><div class="stops-head">
          <span>Caminho da câmera (3D)</span>
          <span class="stops-hint">arraste no quadro · roda = altura · setas = girar</span>
        </div>
        <label class="check"><input id="edit-on" type="checkbox" /> Editar câmera no quadro</label>
        <div class="row">
          <button id="edit-record" class="ghost" type="button">Gravar ponto (R)</button>

        </div>
        <div class="row">
          <button id="edit-save" class="primary" type="button">Salvar caminho (S)</button>
          <button id="edit-normalize" class="ghost" type="button">Normalizar (N)</button>
          <button id="edit-export" class="ghost" type="button">Exportar caminho</button>
        </div>
        <div class="row">
          <label class="ghost file-btn" for="edit-import">Importar caminho</label>
          <input id="edit-import" type="file" accept="application/json" hidden />
        </div>
        <label class="field">
          <span>Lugar (tecla 1-9 voa até ele)</span>
          <select id="edit-place"></select>
        </label>
        <div id="edit-list" class="stops"></div>
        </section>
<section data-pane="out" hidden><div class="row">
          <label class="field">
            <span>Tamanho</span>
            <select id="size">
              <option value="1080x1920">1080 × 1920 (9:16)</option>
              <option value="1920x1080">1920 × 1080 (16:9)</option><option value="3840x2160">4K 16:9</option><option value="1080x1350">4:5</option><option value="1080x1080">1:1</option><option value="720x1280">720 × 1280</option>
              <option value="1440x2560">1440 × 2560</option>
            </select>
          </label>
          <label class="field">
            <span>Quadros/s</span>
            <select id="fps">
              <option value="30">30</option>
              <option value="60">60</option>
            </select>
          </label>
          <label class="field">
            <span>Tour</span>
            <output id="durinfo">—</output>
          </label>
        </div>

        <div class="stops-head">
          <span>Camadas</span>
          <span class="stops-hint">o que aparece no mapa</span>
        </div>
        <label class="field">
          <span>Mineração (ANM)</span>
          <select id="mining-mode">
            <option value="todas">todas as substâncias</option>
            <option value="raras">só terras raras</option>
            <option value="nenhuma">nenhuma</option>
          </select>
        </label>
        <label class="check"><input id="cut-on" type="checkbox" /> Corte de altitude <output id="cut-out">700 m</output></label>
        <label class="field"><input id="cut-h" type="range" min="300" max="1800" step="10" value="700" /></label>
        <p class="status" style="margin:-6px 0 8px">o planalto é tudo acima da linha</p>
        <label class="check"><input id="layers-markers" type="checkbox" checked /> Pontos e etiquetas</label>
        <p id="mining-hint" class="status" style="margin: -4px 0 6px"></p>

        <footer>
          <p id="gpu" class="gpu"></p>
          <p class="note">
            Imagens Sentinel-2 L2A (Copernicus) · relevo SRTM/NASA · pontos OpenStreetMap ·
            mineração ANM SIGMINE (CC BY). Os créditos vão gravados no vídeo.
          </p>
          <p class="note modelos">
            Modelos 3D: Observatório do Vulcão, a partir de foto de
            <a href="https://commons.wikimedia.org/wiki/File:Cristo_Redentor_-_Po%C3%A7os_de_Caldas_-_20250614105558.jpg" target="_blank" rel="noopener">Rodrigo Rocatto</a>
            (Cristo Redentor) e de
            <a href="https://commons.wikimedia.org/wiki/File:Fonte_P._Botelho_02.jpg" target="_blank" rel="noopener">Renato J Muniz</a>
            (Fonte Pedro Botelho) e de
            <a href="https://commons.wikimedia.org/wiki/File:Capela_de_Santa_Cruz_-_Po%C3%A7os_de_Caldas_-_20250613105852.jpg" target="_blank" rel="noopener">Yara Carvalho</a>
            (Capela de Santa Cruz), todas CC BY-SA 4.0, via Wikimedia Commons.
          </p>
        </footer>

      </section>
<div id="bar" class="bar"><div id="fill"></div></div><p id="status" class="status">carregando…</p><a id="download" class="download" style="display:none">Baixar</a><a id="download-again" class="download ghost" style="display:none">Baixar de novo</a></aside>
<section class="timeline" id="timeline">
  <div class="tl-head">
    <b>Linha do tempo</b><span id="save-state" class="status"></span>
    <output id="tl-clock">0:00 / 0:00</output>
    <div class="tl-sum"><span><b id="sum-stops">—</b> paradas</span><span><b id="sum-sec">—</b> s</span><span><b id="sum-frames">—</b> quadros</span></div>
    <button id="tl-collapse" title="Recolher a linha do tempo">recolher</button>
    <div class="tl-zoom">
      <button id="tl-undo" title="Desfazer (Ctrl+Z)">↶ desfazer</button>
      <button id="tl-redo" title="Refazer (Ctrl+Shift+Z)">↷ refazer</button>
      <button id="tl-out" title="Menos zoom">−</button>
      <button id="tl-fit" title="Ver o filme inteiro">tudo</button>
      <button id="tl-in" title="Mais zoom">+</button>
    </div>
  </div>
  <div class="tl-wrap">
    <div class="tl-ruler" id="tl-ruler"></div>
    <div class="tl-lanes" id="lanes"></div>
    <div class="tl-play" id="tl-play"></div>
  </div>
  <label class="field tl-hidden"><input id="tl" type="range" min="0" max="1" step="0.001" value="0" /></label>
  <div id="tl-track" hidden></div><div id="tl-marks" hidden></div>
</section>
</div>
    <script>
      // a broken build should say so instead of sitting on "carregando…"
      addEventListener("error", (e) => {
        // capture phase catches failed script/asset loads too, which do not
        // bubble and would otherwise leave the page silently stuck
        const t = e && e.target;
        if (t && t.tagName === "SCRIPT" && !document.getElementById("status").dataset.err) {
          const st = document.getElementById("status");
          st.dataset.err = "1";
          st.textContent = "não consegui carregar o código da página: recarregue";
          return;
        }
        const st = document.getElementById("status");
        const msg = (e && (e.message || (e.error && e.error.message))) || "erro";
        if (st && !st.dataset.err) {
          st.dataset.err = "1";
          st.textContent = "erro ao carregar: " + msg;
        }
      });
      addEventListener("unhandledrejection", (e) => {
        const st = document.getElementById("status");
        if (st && !st.dataset.err) {
          st.dataset.err = "1";
          st.textContent = "erro ao carregar: " + ((e.reason && e.reason.message) || e.reason);
        }
      });
    </script>
</body>

</html>

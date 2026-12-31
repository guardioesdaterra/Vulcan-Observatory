/* Estúdio de legendas dentro do Estúdio de filmes.
   Pacote de estúdio é overlay: este arquivo só acrescenta um botão e uma moldura.
   Não mexe em data/, em audio/ nem no app do estúdio. */
(function () {
  if (window.__legendasOverlay) return;
  window.__legendasOverlay = true;

  var ESTUDO = '/ferramentas/legendas/?embed=1&lang=pt&rotulo=' + encodeURIComponent('Guardar as falas');
  var CHAVE = 'vulcao-estudio-legendas';

  var estilo = document.createElement('style');
  estilo.textContent = [
    '.vo-legendas-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;margin-left:8px;',
    'border-radius:999px;border:1px solid #ff4a1c;background:#ff4a1c;color:#160803;font:700 13px system-ui,sans-serif;cursor:pointer}',
    '.vo-legendas-btn:hover{filter:brightness(1.07)}',
    '.vo-legendas-overlay{position:fixed;inset:0;z-index:9999;display:none;place-items:center;padding:16px;background:rgba(0,0,0,.86)}',
    '.vo-legendas-overlay[data-aberto="1"]{display:grid}',
    '.vo-legendas-caixa{position:relative;width:min(1680px,100%);height:min(100dvh,100%);background:#000;border:1px solid rgba(255,255,255,.16);border-radius:14px;overflow:hidden}',
    '.vo-legendas-caixa iframe{display:block;width:100%;height:100%;border:0;background:#000}',
    '.vo-legendas-fechar{position:absolute;top:10px;right:12px;z-index:2;width:38px;height:38px;border-radius:10px;',
    'border:1px solid rgba(255,255,255,.22);background:#141414;color:#f6f1e9;font-size:22px;line-height:1;cursor:pointer}',
    '.vo-legendas-fechar:hover{border-color:#ff4a1c;color:#ff4a1c}',
    '.vo-legendas-aviso{position:absolute;left:12px;bottom:12px;z-index:2;max-width:min(560px,80%);padding:9px 12px;border-radius:10px;',
    'background:rgba(10,10,10,.92);border:1px solid rgba(255,255,255,.16);color:#f6f1e9;font:12px/1.4 system-ui,sans-serif}',
    '.vo-legendas-aviso[hidden]{display:none}',
  ].join('');
  document.head.appendChild(estilo);

  var caixa = document.createElement('div');
  caixa.className = 'vo-legendas-overlay';
  caixa.setAttribute('data-aberto', '0');
  caixa.innerHTML = '<div class="vo-legendas-caixa" role="dialog" aria-label="Estúdio de legendas">' +
    '<button type="button" class="vo-legendas-fechar" aria-label="Fechar o Estúdio de legendas">×</button>' +
    '<iframe title="Estúdio de legendas" src="about:blank" allow="clipboard-write; fullscreen"></iframe>' +
    '<p class="vo-legendas-aviso" hidden></p></div>';

  function aviso(texto) {
    var el = caixa.querySelector('.vo-legendas-aviso');
    el.textContent = texto || '';
    el.hidden = !texto;
    if (texto) setTimeout(function () { el.hidden = true; }, 6000);
  }

  window.__legendasAbrir = abrir;

  function abrir() {
    caixa.setAttribute('data-aberto', '1');
    var frame = caixa.querySelector('iframe');
    if (!frame.getAttribute('src') || frame.getAttribute('src') === 'about:blank') frame.src = ESTUDO;
  }

  function fechar() {
    caixa.setAttribute('data-aberto', '0');
    caixa.querySelector('iframe').src = 'about:blank';
  }

  function botao() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vo-legendas-btn';
    btn.textContent = 'Legendas';
    btn.title = 'Abrir o Estúdio de legendas aqui dentro';
    btn.addEventListener('click', abrir);
    return btn;
  }

  function montar() {
    document.body.appendChild(caixa);
    caixa.querySelector('.vo-legendas-fechar').addEventListener('click', fechar);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && caixa.getAttribute('data-aberto') === '1') fechar();
    });
    var topo = document.querySelector('header.top') || document.querySelector('header') || document.body;
    topo.appendChild(botao());
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    var dados = e.data || {};
    if (dados.tipo === 'vo-legendas-pronto') {
      // O estúdio de filmes não tem um arquivo de vídeo aberto: o editor abre
      // sem mídia (importa SRT/VTT ou digita). As falas guardadas da sessão
      // anterior voltam para a tabela.
      var guardadas = [];
      try { guardadas = JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (_) {}
      try {
        e.source.postMessage({ tipo: 'vo-legendas-iniciais', cues: Array.isArray(guardadas) ? guardadas : [] }, location.origin);
      } catch (_) {}
      return;
    }
    if (dados.tipo === 'vo-legendas' && Array.isArray(dados.cues)) {
      var falas = dados.cues.map(function (c) {
        return { start: Number(c.start), end: Number(c.end), text: String(c.text || '') };
      }).filter(function (c) { return c.end > c.start && c.text.trim(); });
      try { localStorage.setItem(CHAVE, JSON.stringify(falas)); } catch (_) {}
      fechar();
      // O app do filme escuta este evento: as falas passam a ser queimadas no vídeo,
      // em segundos do próprio filme (0 = primeiro quadro).
      try {
        window.dispatchEvent(new CustomEvent('vo-legendas-cues', {
          detail: {
            cues: falas,
            captionStyle: typeof dados.captionStyle === 'string' ? dados.captionStyle : undefined,
            captionAnimation: typeof dados.captionAnimation === 'string' ? dados.captionAnimation : undefined,
          },
        }));
      } catch (_) {}
      aviso(falas.length + ' ' + (falas.length === 1 ? 'fala guardada' : 'falas guardadas') +
        '. O filme queima estas falas em segundos do filme: confira o estilo em Saída › Legendas do Estúdio.');
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();

import './app.css';
import '../../tema/vulcanic.css';
import '../../tema/site-header.css';
import { montarTema } from '../../tema/tema.js';
if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed');

const I18N = {
  pt: {
    tPaint: 'Pintura', tVideo: 'Vídeo', tConv: 'Converter', tAudio: 'Áudio',
    soon: 'O editor de vídeo entra aqui assim que fechar o build. Até lá, use o converter e o editor de áudio, que já funcionam.',
    extK: 'Áudio', extTitle: 'O editor de áudio abre em uma aba própria',
    extWhy: 'Ele precisa de um processo isolado para liberar o som na memória (SharedArrayBuffer). Dentro desta moldura o navegador não libera, e o editor aparecia vazio.',
    extOpen: 'Abrir o editor de áudio →', extNote: 'Abre em uma aba nova. O áudio não sai do seu computador.',
    drop: 'Solte aqui: o arquivo abre no Conversor',
  },
  en: {
    tPaint: 'Paint', tVideo: 'Video', tConv: 'Convert', tAudio: 'Audio',
    soon: 'The video editor lands here as soon as its build closes. Until then, the converter and the audio editor already work.',
    extK: 'Audio', extTitle: 'The audio editor opens in its own tab',
    extWhy: 'It needs its own isolated process to release sound into memory (SharedArrayBuffer). Inside this frame the browser withholds it, and the editor came up empty.',
    extOpen: 'Open the audio editor →', extNote: 'Opens in a new tab. Your audio never leaves your computer.',
    drop: 'Drop it: the file opens in the Converter',
  },
};

// Caminhos absolutos: dentro de /ferramentas/editor/app/ o relativo '../x' caía em
// /ferramentas/editor/x (404) e o iframe mostrava a home em vez da ferramenta.
// Pintura é o padrão: o editor de imagem (miniPaint Vulcanic) é a ferramenta principal.
const TOOLS = {
  pintura: { src: '/ferramentas/minipaint/app/?embed=1' },
  // Vídeo: o Vulcão Edits é o editor que funciona hoje (corte, legendas, render).
  // O Estúdio de legendas abre de dentro dele, no botão "Estúdio de legendas".
  video: { src: '/ferramentas/reels/app/?embed=1' },
  converter: { src: '/ferramentas/converter/app/?embed=1' },
  // O editor de áudio (Wavacity) exige isolamento de processo para liberar
  // SharedArrayBuffer. Numa moldura o navegador não isola o documento, então a
  // ferramenta abre na aba dela: /ferramentas/audio/app/ já se isola sozinha.
  audio: { externo: '/ferramentas/audio/app/' },
};

const $ = (s) => document.querySelector(s);
const frame = $('#frame');
const note = $('#note');
const externo = $('#externo');
let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';

function applyLang() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  $('#lang').textContent = lang === 'en' ? 'PT' : 'EN';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = I18N[lang][el.dataset.i18n];
  localStorage.setItem('vo-tool-lang', lang);
  if (note.hidden === false) note.textContent = I18N[lang].soon;
}

function open(tab, user = false) {
  const t = TOOLS[tab] ? tab : 'pintura';
  const tool = TOOLS[t];
  for (const b of document.querySelectorAll('[role="tab"]')) b.setAttribute('aria-selected', String(b.dataset.tab === t));
  if (tool.externo) {
    // Aba própria: some a moldura, fica o painel com o botão. O clique na aba
    // (gesto do usuário) já abre a ferramenta; o painel cobre o pop-up bloqueado.
    frame.hidden = true;
    frame.src = 'about:blank';
    frame.dataset.carregada = '0';
    externo.hidden = false;
    note.hidden = true;
    if (user) window.open(tool.externo, '_blank', 'noopener');
  } else if (!tool.src) {
    externo.hidden = true;
    frame.hidden = true;
    note.hidden = false;
    note.textContent = I18N[lang].soon;
  } else {
    externo.hidden = true;
    note.hidden = true;
    frame.hidden = false;
    if (!frame.getAttribute('src') || !frame.getAttribute('src').endsWith(tool.src)) { frame.dataset.carregada = '0'; frame.src = tool.src; }
  }
  localStorage.setItem('vo-editor-tab', t);
  // a barra da ponte se atualiza sozinha no load do frame e no storage;
  // nada de referenciar atualizarBarra aqui (ela é declarada depois e daria TDZ)
  avisarTema();
  if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
}

for (const b of document.querySelectorAll('[role="tab"]')) b.addEventListener('click', () => open(b.dataset.tab, true));

// arrastar um arquivo para qualquer lugar da moldura manda ele para a aba certa
const veu = document.createElement('div');
veu.className = 'drop-veu';
veu.innerHTML = '<p></p>';
document.body.appendChild(veu);
const rotuloVeu = () => I18N[lang].drop;
let profundidade = 0;
const mostrarVeu = (on) => { veu.classList.toggle('on', on); if (on) veu.firstChild.textContent = rotuloVeu(); };
window.addEventListener('dragenter', (e) => { if (![...(e.dataTransfer && e.dataTransfer.types || [])].includes('Files')) return; profundidade += 1; mostrarVeu(true); });
window.addEventListener('dragover', (e) => { if ([...(e.dataTransfer && e.dataTransfer.types || [])].includes('Files')) { e.preventDefault(); mostrarVeu(true); } });
window.addEventListener('dragleave', () => { profundidade = Math.max(0, profundidade - 1); if (!profundidade) mostrarVeu(false); });
window.addEventListener('drop', (e) => {
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (!f) return;
  e.preventDefault();
  profundidade = 0; mostrarVeu(false);
  // O editor de áudio mora em aba própria e não recebe arquivo por mensagem:
  // vídeo e áudio entram pelo Conversor, que corta e converte os dois.
  open('converter');
  const enviar = () => { try { frame.contentWindow.postMessage({ tipo: 'vo-arquivo', file: f }, location.origin); } catch (_) {} };
  if (frame.dataset.carregada === '1') enviar();
  else frame.addEventListener('load', () => { frame.dataset.carregada = '1'; enviar(); }, { once: true });
});
$('#lang').addEventListener('click', () => { lang = lang === 'pt' ? 'en' : 'pt'; applyLang(); });

// depois de trocar a aparência, avisa a moldura carregada na hora
function avisarTema() {
  try { if (frame.contentWindow) frame.contentWindow.postMessage('vo-tema', location.origin); } catch (_) {}
}
frame.addEventListener('load', avisarTema);
window.addEventListener('storage', (e) => { if (!e.key || e.key === 'vo-tema') avisarTema(); });

applyLang();
open((location.hash || '').slice(1) || localStorage.getItem('vo-editor-tab') || 'pintura');

montarTema();

/* ---------------------------------------------------------------------------
   Ponte com o Vulcão Slides (mesma origem, localStorage).
   A Pintura é o miniPaint num iframe: ele expõe window.Layers e aceita imagem
   por drop. Então a moldura (aqui) é quem faz a ponte — sem tocar no miniPaint.
   - ida:   o Slides grava vulcao.pintura.entrada {src, deckId, slideId, layerId}
            e abre /ferramentas/editor/#pintura
   - volta: este botão lê o canvas composto e grava vulcao.pintura.volta,
            depois abre o Slides, que aplica na camada de origem
--------------------------------------------------------------------------- */
const PONTE_IDA = 'vulcao.pintura.entrada';
const PONTE_VOLTA = 'vulcao.pintura.volta';

const barra = document.createElement('div');
barra.className = 'ponte-pintura';
barra.hidden = true;
const bEnviar = document.createElement('button');
bEnviar.type = 'button';
bEnviar.className = 'ponte-btn';
bEnviar.textContent = 'Enviar para o Slides';
const bAviso = document.createElement('span');
bAviso.className = 'ponte-aviso';
barra.append(bEnviar, bAviso);
document.body.appendChild(barra);

// o app roda dentro da moldura /ferramentas/editor/ (iframe de mesma origem):
// nesse caso a janela que abriu a aba é a de cima, e é ela que fecha
const janelaDeFora = () => {
  try { if (window.top && window.top !== window && window.top.opener) return window.top; } catch (_) { /* origem diferente */ }
  return window;
};

const lerJson = (chave) => {
  try { return JSON.parse(localStorage.getItem(chave) || 'null'); } catch { return null; }
};

// quando a Pintura abre pelo handoff do Slides, o usuário já escolheu o modo:
// entra direto no Photoshop-like em vez de parar na tela de escolha
const escolherModoPintura = () => {
  try {
    const w = frame.contentWindow;
    const cartao = [...w.document.querySelectorAll('.vo-mode-card')].find((b) => /photoshop/i.test(b.textContent || ''));
    if (cartao) { cartao.click(); return true; }
  } catch (_) { /* ainda carregando */ }
  return false;
};

const pinturaPronta = () => {
  try { return !!(frame.contentWindow && frame.contentWindow.Layers && frame.contentWindow.Layers.canvas); } catch { return false; }
};

// espera o miniPaint montar (ele carrega o canvas depois do load do iframe)
const esperarPintura = (tentativas = 60) => new Promise((resolve) => {
  const tick = () => {
    escolherModoPintura();
    if (pinturaPronta()) return resolve(true);
    if (tentativas-- <= 0) return resolve(false);
    setTimeout(tick, 250);
  };
  tick();
});

const soltarNaPintura = async (src, nome) => {
  const w = frame.contentWindow;
  const blob = await (await fetch(src)).blob();
  const file = new File([blob], nome || 'do-slides.png', { type: blob.type || 'image/png' });
  const dt = new DataTransfer();
  dt.items.add(file);
  const alvo = w.document.querySelector('#canvas_minipaint') || w.document.body;
  for (const tipo of ['dragenter', 'dragover', 'drop']) {
    alvo.dispatchEvent(new w.DragEvent(tipo, { bubbles: true, cancelable: true, dataTransfer: dt }));
  }
};

// mensagens da ponte para quem veio do Slides
const t = {
  pt: { enviar: 'Enviar para o Slides', recebida: 'Imagem recebida do slide — edite e envie de volta.', semSlides: 'Esta imagem não veio de um slide.', salva: 'Imagem pronta. Abra o deck no Slides para aplicá-la.' },
  en: { enviar: 'Send to Slides', recebida: 'Image received from the slide — edit and send it back.', semSlides: 'This image did not come from a slide.', salva: 'Image ready. Open the deck in Slides to apply it.' },
};
const atualizarBarra = () => {
  const ida = lerJson(PONTE_IDA) || lerJson('vulcao.pintura.origem');
  const naPintura = TOOLS.pintura && frame && !frame.hidden;
  // a barra fica enquanto houver uma ida em aberto (antes ou depois de receber):
  // é ela que devolve a imagem editada para o slide
  barra.hidden = !(naPintura && ida);
  if (!barra.hidden) {
    bEnviar.textContent = t[lang].enviar;
    bAviso.textContent = ida?.slideId ? t[lang].recebida : t[lang].semSlides;
  }
};

// entrada: quando a Pintura fica pronta, joga a imagem que veio do slide
const receberDoSlides = async () => {
  const ida = lerJson(PONTE_IDA);
  if (!ida || !ida.src) return;
  const ok = await esperarPintura();
  if (!ok) return;
  try {
    await soltarNaPintura(ida.src, `slide-${ida.slideId || 'x'}.png`);
    // a origem fica guardada: o botão de volta precisa saber slide e camada
    localStorage.setItem('vulcao.pintura.origem', JSON.stringify(ida));
    localStorage.removeItem(PONTE_IDA);
    atualizarBarra();
  } catch (_) { /* se falhar, a imagem continua no slide */ }
};

bEnviar.addEventListener('click', () => {
  try {
    const w = frame.contentWindow;
    const src = w.Layers.canvas.toDataURL('image/png');
    const ida = lerJson(PONTE_IDA) || lerJson(PONTE_VOLTA) || {};
    // a origem real vem da ida; se já foi consumida, guardamos no histórico
    const origem = lerJson('vulcao.pintura.origem') || ida;
    localStorage.setItem(PONTE_VOLTA, JSON.stringify({ src, deckId: origem.deckId, slideId: origem.slideId, layerId: origem.layerId, ts: Date.now() }));
    // devolve o controle para a aba do Slides que abriu esta.
    // O app roda dentro da moldura /ferramentas/editor/ (iframe), e é a janela de
    // cima que tem o opener — então quem avisa e fecha é ela, não este documento.
    const fora = janelaDeFora();
    let abriu = null;
    try { abriu = fora.opener && !fora.opener.closed ? fora.opener : null; } catch (_) { abriu = null; }
    if (abriu) {
      try {
        abriu.postMessage({ tipo: 'vulcao-pintura-volta' }, location.origin);
        abriu.focus();
      } catch (_) { /* opener inacessível: cai no fechar */ }
      setTimeout(() => { try { fora.close(); } catch (_) {} }, 200);
    } else {
      // aberto direto pelo menu: nada de navegar esta aba para o Slides; a imagem
      // fica guardada e o deck aplica quando voltar ao foco
      bAviso.textContent = t[lang].salva;
    }
  } catch (_) { /* canvas inacessível */ }
});

frame.addEventListener('load', () => {
  frame.dataset.carregada = '1';
  atualizarBarra();
  receberDoSlides();
});
window.addEventListener('storage', (e) => { if (e.key === PONTE_IDA || e.key === PONTE_VOLTA) atualizarBarra(); });
setTimeout(atualizarBarra, 500);

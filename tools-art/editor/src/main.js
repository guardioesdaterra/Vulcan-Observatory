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

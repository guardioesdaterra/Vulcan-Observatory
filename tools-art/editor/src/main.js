import './app.css';
import '../../tema/vulcanic.css';
import '../../tema/site-header.css';
import { montarTema } from '../../tema/tema.js';
import { montarHeader } from '../../tema/site-header.js';

const I18N = {
  pt: { tVideo: 'Vídeo', tConv: 'Converter', tAudio: 'Áudio', soon: 'O editor de vídeo (OpenCut) entra aqui assim que fechar o build. Até lá, use o converter e o editor de áudio, que já funcionam.' },
  en: { tVideo: 'Video', tConv: 'Convert', tAudio: 'Audio', soon: 'The video editor (OpenCut) lands here as soon as its build closes. Until then, the converter and the audio editor already work.' },
};

const TOOLS = {
  video: { src: null },
  converter: { src: '../converter/?embed=1' },
  audio: { src: '../audio/?embed=1' },
};

const $ = (s) => document.querySelector(s);
const frame = $('#frame');
const note = $('#note');
let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';

function applyLang() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  $('#lang').textContent = lang === 'en' ? 'PT' : 'EN';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = I18N[lang][el.dataset.i18n];
  localStorage.setItem('vo-tool-lang', lang);
  if (note.hidden === false) note.textContent = I18N[lang].soon;
}

function open(tab) {
  const t = TOOLS[tab] ? tab : 'converter';
  for (const b of document.querySelectorAll('[role="tab"]')) b.setAttribute('aria-selected', String(b.dataset.tab === t));
  if (!TOOLS[t].src) {
    frame.hidden = true;
    note.hidden = false;
    note.textContent = I18N[lang].soon;
  } else {
    note.hidden = true;
    frame.hidden = false;
    if (!frame.src.endsWith(TOOLS[t].src)) frame.src = TOOLS[t].src;
  }
  localStorage.setItem('vo-editor-tab', t);
  avisarTema();
  if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
}

for (const b of document.querySelectorAll('[role="tab"]')) b.addEventListener('click', () => open(b.dataset.tab));
$('#lang').addEventListener('click', () => { lang = lang === 'pt' ? 'en' : 'pt'; applyLang(); });

// depois de trocar a aparência, avisa a moldura carregada na hora
function avisarTema() {
  try { if (frame.contentWindow) frame.contentWindow.postMessage('vo-tema', location.origin); } catch (_) {}
}
frame.addEventListener('load', avisarTema);
window.addEventListener('storage', (e) => { if (!e.key || e.key === 'vo-tema') avisarTema(); });

applyLang();
open((location.hash || '').slice(1) || localStorage.getItem('vo-editor-tab') || 'converter');

montarTema();
montarHeader({ atual: '/ferramentas' });

import './app.css';
import '../../tema/vulcanic.css';
import '../../tema/site-header.css';
import { montarTema } from '../../tema/tema.js';
if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed');

const I18N = {
  pt: { tPaint: 'Pintura', tVideo: 'Vídeo', tConv: 'Converter', tAudio: 'Áudio', soon: 'O editor de vídeo (OpenCut) entra aqui assim que fechar o build. Até lá, use o converter e o editor de áudio, que já funcionam.' },
  en: { tPaint: 'Paint', tVideo: 'Video', tConv: 'Convert', tAudio: 'Audio', soon: 'The video editor (OpenCut) lands here as soon as its build closes. Until then, the converter and the audio editor already work.' },
};

// Caminhos absolutos: dentro de /ferramentas/editor/app/ o relativo '../x' caía em
// /ferramentas/editor/x (404) e o iframe mostrava a home em vez da ferramenta.
// Pintura é o padrão: o editor de imagem (miniPaint Vulcanic) é a ferramenta principal.
const TOOLS = {
  pintura: { src: '/ferramentas/minipaint/app/?embed=1' },
  video: { src: null },
  converter: { src: '/ferramentas/converter/app/?embed=1' },
  audio: { src: '/ferramentas/audio/app/?embed=1' },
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
  const t = TOOLS[tab] ? tab : 'pintura';
  for (const b of document.querySelectorAll('[role="tab"]')) b.setAttribute('aria-selected', String(b.dataset.tab === t));
  if (!TOOLS[t].src) {
    frame.hidden = true;
    note.hidden = false;
    note.textContent = I18N[lang].soon;
  } else {
    note.hidden = true;
    frame.hidden = false;
    if (!frame.getAttribute('src') || !frame.getAttribute('src').endsWith(TOOLS[t].src)) { frame.dataset.carregada = '0'; frame.src = TOOLS[t].src; }
  }
  localStorage.setItem('vo-editor-tab', t);
  avisarTema();
  if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
}

for (const b of document.querySelectorAll('[role="tab"]')) b.addEventListener('click', () => open(b.dataset.tab));

// arrastar um arquivo para qualquer lugar da moldura manda ele para a aba certa
const veu = document.createElement('div');
veu.className = 'drop-veu';
veu.innerHTML = '<p></p>';
document.body.appendChild(veu);
const rotuloVeu = () => (lang === 'en' ? 'Drop it: audio goes to Audio, video to Converter' : 'Solte aqui: audio vai para Audio, video para Converter');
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
  const audio = (f.type || '').startsWith('audio') || /\.(mp3|wav|m4a|ogg|flac|opus|aac)$/i.test(f.name);
  const alvo = audio ? 'audio' : 'converter';
  open(alvo);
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

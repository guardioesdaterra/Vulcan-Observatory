import './app.css';
import '../../tema/vulcanic.css';
import '../../tema/site-header.css';
import { montarTema } from '../../tema/tema.js';
if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed');
// carregados só quando a aba abre: o editor de DOCX pesa dezenas de MB
let livroMod = null, wordMod = null;
const carregarLivro = async () => (livroMod ||= await import('./livro.js'));
const carregarWord = async () => (wordMod ||= await import('./word.js'));

const I18N = {
  pt: {
    lede: 'Diagramar um livro em páginas e gerar PDF, ou abrir e editar um arquivo do Word. Tudo no navegador: o arquivo não sai do seu aparelho.',
    tLivro: 'Livro', tWord: 'Word (.docx)',
    s1: '1 · Texto', livroHint: 'Escreva em Markdown: # título, ## capítulo, > citação, **negrito**, *itálico*, listas com -. O Paged.js quebra o texto em páginas de livro e o PDF sai pela impressão do navegador.',
    pageSize: 'Tamanho da página', margin: 'Margem', bookTitle: 'Título corrente', text: 'Texto',
    layout: 'Diagramar', s2: '2 · Páginas', print: 'Imprimir / salvar PDF',
    s3: '1 · Arquivo do Word', chooseDocx: 'Escolher um .docx', docxHint: 'ou arraste aqui. O arquivo abre no editor do SuperDoc, no navegador.',
    docxSave: 'Baixar .docx', s4: '2 · Editar', built: 'Feito com',
  },
  en: {
    lede: 'Lay out a book into pages and print a PDF, or open and edit a Word file. All in the browser: your file never leaves the device.',
    tLivro: 'Book', tWord: 'Word (.docx)',
    s1: '1 · Text', livroHint: 'Write in Markdown: # title, ## chapter, > quote, **bold**, *italic*, lists with -. Paged.js breaks the text into book pages and the PDF comes from the browser print dialog.',
    pageSize: 'Page size', margin: 'Margin', bookTitle: 'Running title', text: 'Text',
    layout: 'Lay out', s2: '2 · Pages', print: 'Print / save PDF',
    s3: '1 · Word file', chooseDocx: 'Choose a .docx', docxHint: 'or drop it here. The file opens in the SuperDoc editor, in the browser.',
    docxSave: 'Download .docx', s4: '2 · Edit', built: 'Built with',
  },
};

let lang = localStorage.getItem('vo-tool-lang') === 'en' ? 'en' : 'pt';
function setLang(l) {
  lang = l;
  localStorage.setItem('vo-tool-lang', l);
  document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
  document.querySelector('#lang').textContent = l === 'en' ? 'PT' : 'EN';
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const v = I18N[l][el.dataset.i18n];
    if (typeof v === 'string') el.textContent = v;
  }
}
document.querySelector('#lang').addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));

function setTab(t) {
  const livro = t !== 'word';
  document.querySelector('#tab-livro').setAttribute('aria-selected', String(livro));
  document.querySelector('#tab-word').setAttribute('aria-selected', String(!livro));
  document.querySelector('#p-livro').hidden = !livro;
  document.querySelector('#p-word').hidden = livro;
  localStorage.setItem('vo-docs-tab', livro ? 'livro' : 'word');
  if (location.hash !== '#' + (livro ? 'livro' : 'word')) history.replaceState(null, '', '#' + (livro ? 'livro' : 'word'));
}
for (const b of document.querySelectorAll('[role="tab"]')) b.addEventListener('click', () => setTab(b.dataset.tab));

document.querySelector('#layout').addEventListener('click', async () => { const m = await carregarLivro(); m.diagramar(); });
document.querySelector('#print').addEventListener('click', async () => { const m = await carregarLivro(); m.imprimir(); });
document.querySelector('#docx').addEventListener('change', async (e) => { const m = await carregarWord(); m.abrirDocx(e.target.files && e.target.files[0]); });
document.querySelector('#docxSave').addEventListener('click', async () => { const m = await carregarWord(); m.salvarDocx(); });
const drop = document.querySelector('#docxDrop');
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', async (e) => {
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (f) { setTab('word'); const m = await carregarWord(); m.abrirDocx(f); }
});

document.querySelector('#md').value = `# O livro\n\n## Primeiro capítulo\n\nEscreva aqui. Este texto vira páginas de livro: cada título de capítulo começa numa página nova, o resto flui, e o PDF sai pela impressão do navegador.\n\n> Uma citação qualquer, para ver o recuo.\n\nMais um parágrafo, para o texto correr para a segunda página e você ver a numeração embaixo.\n`;
setTab((location.hash || '').slice(1) || localStorage.getItem('vo-docs-tab') || 'livro');
setLang(lang);
montarTema();

/* Livro: Markdown -> HTML -> páginas de livro com o Paged.js -> PDF pela impressão. */
import { marked } from 'marked';
import { Previewer } from 'pagedjs';

const SIZES = {
  a5: { w: '148mm', h: '210mm' },
  a4: { w: '210mm', h: '297mm' },
  six: { w: '6in', h: '9in' },
};
const MARGINS = { normal: '20mm', larga: '30mm', estreita: '12mm' };

const $ = (s) => document.querySelector(s);
let pronto = false;

function cssDaPagina() {
  const size = SIZES[$('#pageSize').value] || SIZES.a4;
  const m = MARGINS[$('#margin').value] || MARGINS.normal;
  const titulo = $('#bookTitle').value.trim();
  return `
@page { size: ${size.w} ${size.h}; margin: ${m}; }
@page:left { @bottom-left { content: counter(page); font: 10pt/1 ui-monospace, monospace; color: #666; } }
@page:right { @bottom-right { content: counter(page); font: 10pt/1 ui-monospace, monospace; color: #666; } }
@page:first { @bottom-left { content: ""; } @bottom-right { content: ""; } }
html { font-family: Georgia, "Times New Roman", serif; font-size: 11.5pt; line-height: 1.5; color: #111; }
body { margin: 0; }
h1 { font-size: 24pt; line-height: 1.15; margin: 0 0 18pt; break-after: page; }
h2 { font-size: 16pt; margin: 18pt 0 8pt; break-after: avoid; }
h3 { font-size: 13pt; margin: 14pt 0 6pt; break-after: avoid; }
p { margin: 0 0 8pt; text-align: justify; hyphens: auto; orphans: 2; widows: 2; }
blockquote { margin: 10pt 16pt; padding-left: 10pt; border-left: 2pt solid #c33; font-style: italic; }
img { max-width: 100%; }
table { border-collapse: collapse; width: 100%; font-size: 10pt; }
td, th { border: 1px solid #999; padding: 4pt 6pt; }
code, pre { font-family: ui-monospace, monospace; font-size: 9.5pt; }
pre { white-space: pre-wrap; }
.titulo-corrente { font: 9pt/1 ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; color: #777; margin-bottom: 14pt; }
${titulo ? `.titulo-corrente::after { content: "${titulo.replace(/"/g, '')}"; }` : ''}
`;
}

function marcarTitulos(html) {
  // cada h1 começa numa página nova; o resto flui
  return html;
}

export async function diagramar() {
  const md = $('#md').value.trim();
  if (!md) { $('#pageCount').textContent = 'Escreva algum texto primeiro.'; return; }
  const alvo = $('#preview');
  alvo.innerHTML = '';
  $('#previewCard').hidden = false;
  $('#pageCount').textContent = 'Diagramando…';
  const html = `<div class="livro">${marcarTitulos(marked.parse(md))}</div>`;
  const paged = new Previewer();
  try {
    const fluxo = await paged.preview(html, [cssDaPagina()], alvo);
    pronto = true;
    const n = fluxo.total;
    $('#pageCount').textContent = `${n} página${n === 1 ? '' : 's'}`;
    alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    $('#pageCount').textContent = `Não deu certo: ${e && e.message ? e.message : e}`;
  }
}

export function imprimir() {
  if (!pronto) { $('#pageCount').textContent = 'Diagrame primeiro.'; return; }
  document.body.classList.add('imprimindo');
  window.print();
  setTimeout(() => document.body.classList.remove('imprimindo'), 500);
}

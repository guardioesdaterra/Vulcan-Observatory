// Linguagem de cartaz para as páginas-chave do Jornal do Vulcão: foto em duotônico,
// tipo gigante (Anton), uma cor chapada por página, etiqueta em pílula, rótulo lateral
// vertical e bastante respiro. Alterna com as páginas de colagem (papel rasgado, fita),
// que seguem no miolo. Paleta gira por página/edição: verde, laranja, amarelo, violeta.
export const PAL = ['#37b06c', '#ff4b1f', '#ffd23f', '#8f6bd8']
export const pal = (seed) => PAL[((seed % PAL.length) + PAL.length) % PAL.length]

// Foto em duotônico (preto → cor chapada): cinza por cima de preto, cor em multiply.
export const duo = (src, accent, style = '', pb = false, fit = 'cover') =>
  `<div class="duo${pb ? ' pb' : ''}${fit === 'contain' ? ' fit' : ''}" style="--ac:${accent};${style}"><img src="${src}"></div>`

// Rótulo lateral vertical (lê de baixo para cima, como nos cartazes).
export const vside = (txt, style = '') => `<div class="vside" style="${style}">${txt}</div>`

// Etiqueta em pílula, cor chapada.
export const ptag = (txt, accent, ink = '#0e0e0c') => `<span class="ptag" style="background:${accent};color:${ink}">${txt}</span>`

export const POSTER_CSS = `
.page.post { background:#0e0e0c }
.page.post::before { background:none }
.page.post .folio span { background:#0e0e0c; color:#efeae2; border:1px solid #efeae2 }
.duo { position:absolute; overflow:hidden; background:#0e0e0c; z-index:1 }
.duo img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:grayscale(1) contrast(1.14) brightness(.96) }
.duo.pb img { filter:none }
.duo.fit img { object-fit:contain }
.duo::after { content:''; position:absolute; inset:0; background:var(--ac); mix-blend-mode:multiply }
.mega { font-family:'Anton', Impact, sans-serif; text-transform:uppercase; line-height:.88; letter-spacing:-.004em; font-weight:400 }
.vside { position:absolute; writing-mode:vertical-rl; transform:rotate(180deg); font:700 10.5px 'Inter Tight Variable'; letter-spacing:.34em; text-transform:uppercase; white-space:nowrap; z-index:6 }
.page.lt .vside { color:#0e0e0c } .page.dk .vside, .page.post .vside { color:#efeae2 }
.ptag { display:inline-block; padding:7px 15px 6px; border-radius:999px; font:800 12px/1 'Inter Tight Variable'; letter-spacing:.09em; text-transform:uppercase }
.pnum .anton { line-height:.95 }
.pnum .lbl { margin-top:4px; max-width:118px; line-height:1.4 }
.pcap { font-size:9px; letter-spacing:.05em; color:#b9b3a6; line-height:1.4 }
.page.post .lbl { font-size:9.5px }
.page.post .cap { font-size:8.5px }
`

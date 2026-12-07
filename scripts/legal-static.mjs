// Builds self-contained static HTML (inline CSS, no JS) for the privacy policy and terms, from content/legal.ts.
import { writeFileSync, mkdirSync } from 'node:fs'
import { PRIVACY, TERMS } from '../content/legal.ts'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const CSS = `:root{--bg:#f6f1f4;--ink:#15101b;--mut:#625a6e;--hair:#d8cdd9;--acc:#b33000;--sf:#fffafb}
@media(prefers-color-scheme:dark){:root{--bg:#0c0912;--ink:#f1ebf5;--mut:#a79fb3;--hair:#34293f;--acc:#ff7a4d;--sf:#181222}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 1.0625rem/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.w{max-width:760px;margin:0 auto;padding:clamp(1.2rem,5vw,3rem) clamp(1rem,5vw,2rem) 4rem}
.k{font:500 .78rem/1 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);margin:0 0 1rem}
h1,h2{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-weight:400;line-height:1.02;margin:0}
h1{font-size:clamp(2.4rem,9vw,4.4rem);margin-bottom:1.2rem}h2{font-size:clamp(1.5rem,4.6vw,2.2rem);margin:2.6rem 0 .9rem}
.l{font-size:1.15rem;color:var(--mut);max-width:58ch}.u{font:.8rem ui-monospace,Menlo,monospace;color:var(--mut)}
p{margin:0 0 .9rem}section{border-top:1px solid var(--hair)}a{color:var(--acc)}
.lang{display:flex;gap:1rem;margin-bottom:2rem;font:.85rem ui-monospace,Menlo,monospace}hr{border:0;border-top:2px solid var(--hair);margin:4rem 0}
footer{margin-top:3rem;font:.8rem ui-monospace,Menlo,monospace;color:var(--mut)}`
const block = (d, id, lang) => `<article id="${id}" lang="${lang}"><p class="k">${esc(d.kicker)}</p><h1>${esc(d.title)}</h1><p class="l">${esc(d.lede)}</p><p class="u">${esc(d.updated)}</p>${d.secs.map((s, i) => `<section><h2>${String(i + 1).padStart(2, '0')}. ${esc(s.h)}</h2>${s.p.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`).join('')}</article>`
const page = (set, file) => {
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(set.pt.title)} · Vulcan Observatory</title><meta name="description" content="${esc(set.pt.lede)}"><style>${CSS}</style></head><body><div class="w"><nav class="lang"><a href="#pt">Português</a><a href="#en">English</a></nav>${block(set.pt, 'pt', 'pt-BR')}<hr>${block(set.en, 'en', 'en')}<footer>Vulcan Observatory · Earth Guardians (Guardiões da Terra), Brasil</footer></div></body></html>`
  mkdirSync('public/legal', { recursive: true }); writeFileSync('public/legal/' + file, html)
}
page(PRIVACY, 'privacidade.html'); page(TERMS, 'termos.html')

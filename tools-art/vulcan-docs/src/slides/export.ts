// Exportação da apresentação: PDF (pelo navegador) e PPTX (pptxgenjs).
import { SLIDE_H, SLIDE_W, patternUrl, type Slide } from "./model";

const px = (n: number) => n / 96; // 1280px = 13,33in

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const slideHtml = (s: Slide) => `
<section class="slide" style="background:${s.bg}">
${s.els
  .filter((e) => !e.hidden)
  .map((e) => {
    const padrao = e.pattern
      ? `background-image:url(&quot;${patternUrl(e.pattern)}&quot;);background-repeat:repeat;`
      : "";
    const filtro = e.filters
      ? `filter:brightness(${e.filters.brightness}) contrast(${e.filters.contrast}) saturate(${e.filters.saturate})${e.filters.grayscale ? " grayscale(1)" : ""};`
      : "";
    const caixa = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;`;
    if (e.kind === "image" && e.src)
      // o lineart da imagem vai por CIMA dela, como no editor (.sl-pat);
      // como background ele ficaria escondido atrás da foto
      return `<div class="el img" style="${caixa}"><img src="${e.src}" style="width:100%;height:100%;object-fit:contain;${filtro}"/>${
        e.pattern
          ? `<i style="position:absolute;inset:0;background-image:url(&quot;${patternUrl(e.pattern)}&quot;);background-repeat:repeat"></i>`
          : ""
      }</div>`;
    return `<div class="el" style="${caixa}
  color:${e.color};font-size:${e.size}px;font-weight:${e.bold ? 700 : 400};
  font-style:${e.italic ? "italic" : "normal"};text-align:${e.align};
  font-family:${e.serif ? "'Instrument Serif', Georgia, serif" : "'Inter Tight', system-ui, sans-serif"};
  ${e.fill ? `background:${e.fill};padding:18px;` : ""}${padrao}">${esc(e.text).replace(/\n/g, "<br/>")}</div>`;
  })
  .join("\n")}
</section>`;

const FONTES_URL =
  "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;400;500;600;700&display=swap";

// As fontes do slide precisam estar DENTRO do documento de impressão: se vierem
// de um link, o PDF pode sair com Georgia no lugar de Instrument Serif e a linha
// quebra em outro lugar. Aqui o CSS do Google é baixado e os woff2 viram data URL.
let fontesCache: string | null = null;

const paraBase64 = (bytes: Uint8Array) => {
  let out = "";
  const passo = 0x8000;
  for (let i = 0; i < bytes.length; i += passo) {
    out += String.fromCharCode(...bytes.subarray(i, i + passo));
  }
  return btoa(out);
};

export const fontesEmbutidas = async (): Promise<string> => {
  if (fontesCache !== null) return fontesCache;
  try {
    const css = await fetch(FONTES_URL).then((r) => (r.ok ? r.text() : ""));
    if (!css) throw new Error("sem css das fontes");
    const urls = Array.from(new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)"']+/g) ?? []));
    let out = css;
    for (const u of urls) {
      const r = await fetch(u);
      if (!r.ok) continue;
      out = out.split(u).join(`data:font/woff2;base64,${paraBase64(new Uint8Array(await r.arrayBuffer()))}`);
    }
    fontesCache = out;
    return out;
  } catch {
    fontesCache = "";
    return "";
  }
};

export const toSlidesHtml = (slides: Slide[], title: string, fontCss = "") => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>${esc(title)}</title>
${fontCss ? `<style>${fontCss}</style>` : `<link href="${FONTES_URL}" rel="stylesheet"/>`}
<style>
  @page { size: ${SLIDE_W}px ${SLIDE_H}px; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin:0; background:#0a0a0a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .el.img { display:block; }
  .slide { position: relative; width: ${SLIDE_W}px; height: ${SLIDE_H}px; overflow: hidden;
    page-break-after: always; break-after: page; }
  .slide:last-child { page-break-after: auto; }
  /* precisa ser idêntico ao .sl-el do editor (slides.css): mesma entrelinha e
     mesmo letter-spacing, senão a linha quebra em outro lugar no PDF */
  .el { position: absolute; white-space: pre-wrap; line-height: 1.16; letter-spacing: -0.01em;
    margin: 0; text-rendering: geometricPrecision; }
</style></head>
<body>${slides.map(slideHtml).join("\n")}</body></html>`;

// PDF pela impressão do navegador, dentro de um iframe escondido: window.open
// é bloqueado quando o app roda embutido na página do site (sem allow-popups).
export const printSlides = async (slides: Slide[], title: string) => {
  const fontCss = await fontesEmbutidas();
  document.getElementById("vulcao-print-frame")?.remove();
  const f = document.createElement("iframe");
  f.id = "vulcao-print-frame";
  f.setAttribute("aria-hidden", "true");
  f.style.cssText =
    "position:fixed;left:-9999px;top:0;width:1280px;height:720px;border:0;opacity:0;pointer-events:none";
  document.body.appendChild(f);
  const doc = f.contentDocument;
  if (!doc) return;
  doc.open();
  doc.write(toSlidesHtml(slides, title, fontCss));
  doc.close();
  const win = f.contentWindow as (Window & typeof globalThis) | null;
  const imprimir = () => {
    try {
      win?.focus();
      win?.print();
    } catch {
      /* sem permissao de impressao: o frame fica la, sem quebrar o app */
    }
  };
  const fontes = (doc as Document & { fonts?: FontFaceSet }).fonts;
  if (fontes?.ready) fontes.ready.then(() => setTimeout(imprimir, 250));
  else setTimeout(imprimir, 700);
};

export const toPptx = async (slides: Slide[], title: string) => {
  // importado só na hora de exportar: a biblioteca é grande e não precisa
  // carregar junto com o editor
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "VULCAO", width: px(SLIDE_W), height: px(SLIDE_H) });
  pptx.layout = "VULCAO";
  pptx.title = title;

  for (const s of slides) {
    const slide = pptx.addSlide();
    slide.background = { color: s.bg.replace("#", "") };
    for (const e of s.els) {
      if (e.kind === "image" && e.src) {
        slide.addImage({ data: e.src, x: px(e.x), y: px(e.y), w: px(e.w), h: px(e.h) });
        continue;
      }
      slide.addText(e.text, {
        x: px(e.x),
        y: px(e.y),
        w: px(e.w),
        h: px(e.h),
        fontSize: Math.round(e.size * 0.75), // px -> pt
        bold: e.bold,
        italic: e.italic,
        color: e.color.replace("#", ""),
        align: e.align,
        fontFace: e.serif ? "Instrument Serif" : "Inter Tight",
        valign: "top",
        ...(e.fill ? { fill: { color: e.fill.replace("#", "") } } : {}),
      });
    }
  }
  return (await pptx.write({ outputType: "blob" })) as Blob;
};

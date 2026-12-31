// Exportação da apresentação: PDF (pelo navegador) e PPTX (pptxgenjs).
import { SLIDE_H, SLIDE_W, type Slide } from "./model";

const px = (n: number) => n / 96; // 1280px = 13,33in

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const slideHtml = (s: Slide) => `
<section class="slide" style="background:${s.bg}">
${s.els
  .map((e) =>
    e.kind === "image" && e.src
      ? `<img class="el" src="${e.src}" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;object-fit:contain"/>`
      : `<div class="el" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;
  color:${e.color};font-size:${e.size}px;font-weight:${e.bold ? 700 : 400};
  font-style:${e.italic ? "italic" : "normal"};text-align:${e.align};
  font-family:${e.serif ? '"Instrument Serif", Georgia, serif' : '"Inter Tight", system-ui, sans-serif'};
  ${e.fill ? `background:${e.fill};padding:18px;` : ""}">${esc(e.text).replace(/\n/g, "<br/>")}</div>`,
  )
  .join("\n")}
</section>`;

export const toSlidesHtml = (slides: Slide[], title: string) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;400;500;600&display=swap" rel="stylesheet"/>
<style>
  @page { size: ${SLIDE_W}px ${SLIDE_H}px; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin:0; background:#0a0a0a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .slide { position: relative; width: ${SLIDE_W}px; height: ${SLIDE_H}px; overflow: hidden;
    page-break-after: always; break-after: page; }
  .slide:last-child { page-break-after: auto; }
  .el { position: absolute; white-space: pre-wrap; line-height: 1.18; }
</style></head>
<body>${slides.map(slideHtml).join("\n")}</body></html>`;

// PDF pela impressão do navegador, dentro de um iframe escondido: window.open
// é bloqueado quando o app roda embutido na página do site (sem allow-popups).
export const printSlides = (slides: Slide[], title: string) => {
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
  doc.write(toSlidesHtml(slides, title));
  doc.close();
  const win = f.contentWindow as (Window & typeof globalThis) | null;
  const imprimir = () => {
    try {
      win?.focus();
      win?.print();
    } catch {
      /* sem permissão de impressão: o frame fica lá, sem quebrar o app */
    }
  };
  const fontes = (doc as Document & { fonts?: FontFaceSet }).fonts;
  if (fontes?.ready) fontes.ready.then(() => setTimeout(imprimir, 150));
  else setTimeout(imprimir, 600);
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

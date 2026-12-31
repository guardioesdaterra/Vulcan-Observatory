// Modo apresentação com reveal.js + GSAP.
//
// Decisão de arquitetura: o reveal.js vive SÓ aqui. Ele recebe as slides num
// container próprio (montado na hora, fora da árvore do editor) e cuida de
// escala, navegação, transições e fragmentos. O editor e o documento de
// impressão continuam sendo o nosso DOM de sempre, então o PDF não muda nem
// um pixel: o reveal nunca chega perto do print path.
//
// O GSAP é a engine das animações de camada (entrada, loop) e do fundo
// (paralaxe do lineart, ken burns nas imagens).
import * as React from "react";
import Reveal from "./vendor/reveal.esm.js";
import { gsap } from "./vendor/gsap-index.js";
import "./vendor/reveal.css";
import { SLIDE_H, SLIDE_W, patternUrl, type Slide } from "./model";

export type Trans = "fade" | "slide" | "none";

const ENTRADAS: Record<string, { from: Record<string, unknown>; dur: number }> = {
  fade: { from: { opacity: 0 }, dur: 0.5 },
  up: { from: { opacity: 0, y: 26 }, dur: 0.55 },
  scale: { from: { opacity: 0, scale: 0.94 }, dur: 0.55 },
  left: { from: { opacity: 0, x: -34 }, dur: 0.55 },
  blur: { from: { opacity: 0, filter: "blur(10px)" }, dur: 0.6 },
};

const estiloDe = (e: Slide["els"][number]): string => {
  const base = `position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;`;
  if (e.kind === "image") return base;
  const filtro = e.filters
    ? `filter:brightness(${e.filters.brightness}) contrast(${e.filters.contrast}) saturate(${e.filters.saturate})${e.filters.grayscale ? " grayscale(1)" : ""};`
    : "";
  return (
    base +
    `color:${e.color};font-size:${e.size}px;font-weight:${e.bold ? 700 : 400};` +
    `font-style:${e.italic ? "italic" : "normal"};text-align:${e.align};` +
    `font-family:${e.serif ? "'Instrument Serif', Georgia, serif" : "'Inter Tight', system-ui, sans-serif"};` +
    `background:${e.fill ?? "transparent"};padding:${e.fill ? 18 : 0}px;` +
    (e.pattern ? `background-image:url("${patternUrl(e.pattern)}");background-repeat:repeat;` : "") +
    filtro
  );
};

const montarPalco = (s: Slide): HTMLElement => {
  const palco = document.createElement("div");
  palco.className = "ap-palco";
  palco.style.cssText = `position:relative;width:${SLIDE_W}px;height:${SLIDE_H}px;overflow:hidden`;
  s.els
    .filter((e) => !e.hidden)
    .forEach((e) => {
      const n = document.createElement("div");
      n.className = "ap-el" + (e.frag ? " fragment" : "");
      n.dataset.anim = e.anim ?? "none";
      n.dataset.loop = e.loop ?? "none";
      n.style.cssText = estiloDe(e);
      if (e.kind === "image") {
        const img = document.createElement("img");
        img.src = e.src ?? "";
        img.alt = "";
        img.style.cssText = "width:100%;height:100%;object-fit:contain;display:block" +
          (e.filters
            ? `;filter:brightness(${e.filters.brightness}) contrast(${e.filters.contrast}) saturate(${e.filters.saturate})${e.filters.grayscale ? " grayscale(1)" : ""}`
            : "");
        n.appendChild(img);
        if (e.pattern) {
          const pat = document.createElement("i");
          pat.className = "ap-pat";
          pat.style.cssText = `position:absolute;inset:0;background-image:url("${patternUrl(e.pattern)}");background-repeat:repeat`;
          n.appendChild(pat);
        }
      } else {
        n.textContent = e.text;
        if (e.pattern) n.classList.add("ap-pat");
      }
      palco.appendChild(n);
    });
  return palco;
};

const animarSecao = (sec: HTMLElement, s: Slide) => {
  const nodes = [...sec.querySelectorAll<HTMLElement>(".ap-el")];
  nodes.forEach((n, i) => {
    if (n.classList.contains("fragment")) return; // fragmento entra no passo dele
    const preset = ENTRADAS[n.dataset.anim ?? "none"];
    if (preset) {
      // fromTo explícito: um "from" captura o valor atual, e quando a seção é
      // animada duas vezes (initialize + slidechanged) ele trava em 0
      gsap.killTweensOf(n);
      gsap.fromTo(n, { ...preset.from }, {
        opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)",
        duration: preset.dur,
        ease: "power2.out",
        delay: Math.min(i * 0.07, 0.7),
      });
    }
    const loop = n.dataset.loop ?? "none";
    if (loop === "pulse") gsap.to(n, { scale: 1.03, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
    if (loop === "float") gsap.to(n, { y: "+=8", duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
    if (loop === "shine") gsap.to(n, { opacity: 0.72, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
  });
  // fundo
  if (s.bgAnim === "parallax") {
    const alvos = sec.querySelectorAll<HTMLElement>(".ap-pat");
    alvos.forEach((n) =>
      gsap.to(n, { backgroundPosition: "+=180px 0px", duration: 9, repeat: -1, ease: "none" }),
    );
  }
  if (s.bgAnim === "kenburns") {
    sec.querySelectorAll<HTMLElement>(".ap-el img").forEach((img) =>
      gsap.fromTo(img, { scale: 1 }, { scale: 1.07, duration: 12, repeat: -1, yoyo: true, ease: "sine.inOut" }),
    );
  }
  if (s.bgAnim === "pulse") {
    gsap.fromTo(sec, { opacity: 0.94 }, { opacity: 1, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
  }
};

export default function Present({
  slides,
  start,
  trans,
  onExit,
}: {
  slides: Slide[];
  start: number;
  trans: Trans;
  onExit: () => void;
}) {
  const host = React.useRef<HTMLDivElement | null>(null);
  const deck = React.useRef<any>(null);
  const [atual, setAtual] = React.useState(start);
  const [barra, setBarra] = React.useState(true);

  React.useEffect(() => {
    const raiz = host.current;
    if (!raiz) return;
    raiz.innerHTML = "";
    const revealEl = document.createElement("div");
    revealEl.className = "reveal ap-reveal";
    const slidesEl = document.createElement("div");
    slidesEl.className = "slides";
    slides.forEach((s) => {
      const sec = document.createElement("section");
      sec.className = "ap-sec";
      sec.style.background = s.bg;
      // o reveal pinta as camadas de fundo dele; sem isso a tela fica branca
      // nas bordas (letterbox) e atrás da slide
      sec.setAttribute("data-background", s.bg);
      sec.appendChild(montarPalco(s));
      slidesEl.appendChild(sec);
    });
    revealEl.appendChild(slidesEl);
    raiz.appendChild(revealEl);

    const r = new Reveal(revealEl, {
      embedded: true,
      view: "slide",
      hash: false,
      history: false,
      controls: false,
      progress: false,
      keyboard: true,
      touch: true,
      overview: false,
      center: false,
      width: SLIDE_W,
      height: SLIDE_H,
      margin: 0,
      minScale: 0.1,
      maxScale: 2,
      transition: trans === "none" ? "none" : trans,
      backgroundTransition: "none",
      autoAnimate: false,
      fragments: true,
      respondToHashChanges: false,
    });
    deck.current = r;

    r.initialize().then(() => {
      if (start > 0) r.slide(start, 0, true);
      const idx = r.getIndices().h;
      setAtual(idx);
      animarSecao(revealEl.querySelectorAll("section")[idx] as HTMLElement, slides[idx]);
    });

    r.on("slidechanged", (ev: any) => {
      setAtual(ev.indexh);
      const sec = ev.currentSlide as HTMLElement;
      const s = slides[ev.indexh];
      if (sec && s) animarSecao(sec, s);
    });
    r.on("fragmentshown", (ev: any) => {
      const n = ev.fragment as HTMLElement;
      const preset = ENTRADAS[n.dataset.anim ?? "none"];
      gsap.killTweensOf(n);
      gsap.fromTo(
        n,
        preset ? { ...preset.from } : { opacity: 0 },
        { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: preset?.dur ?? 0.35, ease: "power2.out" },
      );
    });

    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onExit();
      else if (ev.key === "f" || ev.key === "F") {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("keydown", tecla);
      try {
        r.destroy();
      } catch {
        /* já foi */
      }
      deck.current = null;
      raiz.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ir = (d: number) => {
    const r = deck.current;
    if (!r) return;
    if (d > 0) r.next();
    else r.prev();
  };

  return (
    <div className="ap">
      <div className="ap-host" ref={host} />
      {barra && (
        <div className="ap-bar">
          <button onClick={() => ir(-1)} aria-label="Slide anterior">
            ‹
          </button>
          <span className="ap-n">
            {atual + 1} / {slides.length}
          </span>
          <button onClick={() => ir(1)} aria-label="Próximo slide">
            ›
          </button>
          <span className="ap-sep" />
          <button onClick={() => setBarra(false)} title="Esconder os controles">
            limpar
          </button>
          <button onClick={onExit} title="Sair (Esc)">
            sair
          </button>
        </div>
      )}
    </div>
  );
}

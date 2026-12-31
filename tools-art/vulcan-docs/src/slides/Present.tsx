// Modo apresentação: uma slide por vez, tela cheia, com transição entre slides
// e animação de entrada por elemento. Sem biblioteca: CSS + View Transitions
// quando o navegador tem, e um fade de reserva quando não tem.
import * as React from "react";
import { SLIDE_H, SLIDE_W, patternUrl, type Slide } from "./model";

export type Trans = "fade" | "slide" | "none";

const anima = (e: { anim?: string | null }) => e.anim && e.anim !== "none";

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
  const [i, setI] = React.useState(Math.min(Math.max(0, start), slides.length - 1));
  const [escala, setEscala] = React.useState(1);
  const [rodape, setRodape] = React.useState(true);
  const caixa = React.useRef<HTMLDivElement | null>(null);

  const ir = React.useCallback(
    (n: number) => {
      const alvo = Math.max(0, Math.min(slides.length - 1, n));
      if (alvo === i) return;
      const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
      if (trans !== "none" && typeof doc.startViewTransition === "function") {
        doc.startViewTransition(() => setI(alvo));
      } else {
        setI(alvo);
      }
    },
    [i, slides.length, trans],
  );

  // escala o palco para caber na tela inteira
  React.useEffect(() => {
    const medir = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setEscala(Math.min(w / SLIDE_W, h / SLIDE_H));
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  React.useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onExit();
      else if (ev.key === "ArrowRight" || ev.key === " " || ev.key === "PageDown") {
        ev.preventDefault();
        ir(i + 1);
      } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
        ev.preventDefault();
        ir(i - 1);
      } else if (ev.key === "Home") ir(0);
      else if (ev.key === "End") ir(slides.length - 1);
      else if (ev.key === "f" || ev.key === "F") {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [i, ir, onExit, slides.length]);

  // toque: metade direita avança, metade esquerda volta
  const toque = React.useRef<{ x: number; y: number } | null>(null);

  const s = slides[i];

  return (
    <div
      className={`ap ap-${trans}`}
      ref={caixa}
      onPointerDown={(ev) => {
        toque.current = { x: ev.clientX, y: ev.clientY };
      }}
      onPointerUp={(ev) => {
        const t = toque.current;
        toque.current = null;
        if (!t) return;
        const dx = ev.clientX - t.x;
        const dy = ev.clientY - t.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          ir(dx < 0 ? i + 1 : i - 1);
          return;
        }
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          const meio = window.innerWidth / 2;
          if (ev.clientX < meio - 40) ir(i - 1);
          else if (ev.clientX > meio + 40) ir(i + 1);
        }
      }}
    >
      <div
        className="ap-palco"
        style={{ width: SLIDE_W * escala, height: SLIDE_H * escala }}
      >
        <div
          key={i}
          className="ap-slide"
          style={{
            width: SLIDE_W,
            height: SLIDE_H,
            transform: `scale(${escala})`,
            background: s.bg,
          }}
        >
          {s.els
            .filter((e) => !e.hidden)
            .map((e, idx) => {
              const base = {
                left: e.x,
                top: e.y,
                width: e.w,
                height: e.h,
                animationDelay: `${Math.min(idx * 70, 700)}ms`,
              } as React.CSSProperties;
              const cls = "ap-el" + (anima(e) ? ` ap-in-${e.anim}` : " ap-sem");
              if (e.kind === "image")
                return (
                  <div key={e.id} className={cls} style={base}>
                    <img
                      src={e.src}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        filter: e.filters
                          ? `brightness(${e.filters.brightness}) contrast(${e.filters.contrast}) saturate(${e.filters.saturate})${e.filters.grayscale ? " grayscale(1)" : ""}`
                          : undefined,
                      }}
                    />
                    {e.pattern && (
                      <i
                        style={{
                          position: "absolute",
                          inset: 0,
                          backgroundImage: `url("${patternUrl(e.pattern)}")`,
                          backgroundRepeat: "repeat",
                        }}
                      />
                    )}
                  </div>
                );
              return (
                <div
                  key={e.id}
                  className={cls}
                  style={{
                    ...base,
                    color: e.color,
                    fontSize: e.size,
                    fontWeight: e.bold ? 700 : 400,
                    fontStyle: e.italic ? "italic" : "normal",
                    textAlign: e.align,
                    fontFamily: e.serif
                      ? '"Instrument Serif", Georgia, serif'
                      : '"Inter Tight", system-ui, sans-serif',
                    background: e.fill ?? "transparent",
                    backgroundImage: e.pattern ? `url("${patternUrl(e.pattern)}")` : undefined,
                    backgroundRepeat: e.pattern ? "repeat" : undefined,
                    padding: e.fill ? 18 : 0,
                  }}
                >
                  {e.text}
                </div>
              );
            })}
        </div>
      </div>

      {rodape && (
        <div className="ap-bar">
          <button onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Slide anterior">
            ‹
          </button>
          <span className="ap-n">
            {i + 1} / {slides.length}
          </span>
          <button onClick={() => ir(i + 1)} disabled={i === slides.length - 1} aria-label="Próximo slide">
            ›
          </button>
          <span className="ap-sep" />
          <button onClick={() => setRodape(false)} title="Esconder os controles">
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

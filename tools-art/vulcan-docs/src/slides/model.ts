// Modelo da apresentação. Uma slide é 1280x720 (16:9) em unidades lógicas;
// na tela ela é escalada, no PPTX vira polegadas (px / 96).
export type Align = "left" | "center" | "right";

export type El = {
  id: string;
  kind: "text" | "image";
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
  align: Align;
  serif: boolean;
  fill?: string | null;
  src?: string; // imagem (data URL), só para kind "image"
  locked?: boolean;
  hidden?: boolean;
  // lineart aplicado à camada (padrão vetorial com espessura e cor próprias)
  pattern?: { kind: string; thickness: number; color: string } | null;
  // ajustes da imagem (CSS filter)
  filters?: { brightness: number; contrast: number; saturate: number; grayscale: boolean } | null;
  // animação de entrada no modo apresentação
  anim?: "none" | "fade" | "up" | "scale" | "left" | "blur" | null;
  // animação contínua (GSAP)
  loop?: "none" | "pulse" | "float" | "shine" | null;
  // entra só no passo (fragmento do reveal)
  frag?: boolean;
};

export type Slide = {
  id: string;
  bg: string;
  els: El[];
  // animação do fundo no apresentador: paralaxe do lineart, ken burns, pulso
  bgAnim?: "none" | "parallax" | "kenburns" | "pulse" | null;
};

export const SLIDE_W = 1280;
export const SLIDE_H = 720;

export const uid = () => Math.random().toString(36).slice(2, 9);

export const PALETTE = {
  ink: "#0a0a0a",
  ink2: "#141110",
  ink3: "#1f1b19",
  paper: "#f5efe8",
  mut: "#a8a09a",
  accent: "#ff4b1f",
  peach: "#ffd0c2",
  green: "#5fd08f",
  yellow: "#ffd166",
  blue: "#8ab4ff",
};

export const newText = (over: Partial<El> = {}): El => ({
  id: uid(),
  kind: "text",
  x: 120,
  y: 120,
  w: 760,
  h: 120,
  text: "Texto novo",
  size: 40,
  color: PALETTE.paper,
  bold: false,
  italic: false,
  align: "left",
  serif: true,
  fill: null,
  ...over,
});

export const blankSlide = (): Slide => ({ id: uid(), bg: PALETTE.ink2, els: [] });

export const newImage = (src: string, over: Partial<El> = {}): El => ({
  ...newText({ text: "", size: 40, serif: false, w: 640, h: 360, ...over }),
  kind: "image",
  src,
});

// Linearts do Observatório: os mesmos desenhos do app (Topo Contours, Leaf
// Scatter, Sprouts, Rolling Waves, Scale Ripples), em SVG, com espessura e cor
// por camada. O padrão é gerado como data URL para servir de fundo do elemento
// e de fundo de slide, e sai igual no PDF.
export const PATTERNS: { id: string; nome: string }[] = [
  { id: "topo", nome: "Curvas de nível" },
  { id: "folhas", nome: "Folhas" },
  { id: "brotos", nome: "Brotos" },
  { id: "ondas", nome: "Ondas" },
  { id: "escamas", nome: "Escamas" },
];

const svgDoPadrao = (kind: string, espessura: number, cor: string) => {
  const t = Math.max(0.4, espessura);
  const c = cor.replace("#", "%23");
  const corpo: Record<string, string> = {
    topo: `<path d="M0 20 C 30 4, 60 36, 90 20 S 150 4, 180 20" fill="none" stroke="${cor}" stroke-width="${t}"/>
           <path d="M0 50 C 30 34, 60 66, 90 50 S 150 34, 180 50" fill="none" stroke="${cor}" stroke-width="${t}"/>
           <path d="M0 80 C 30 64, 60 96, 90 80 S 150 64, 180 80" fill="none" stroke="${cor}" stroke-width="${t}"/>`,
    folhas: `<path d="M20 60 C 20 30, 40 12, 60 12 C 60 40, 44 60, 20 60 Z" fill="none" stroke="${cor}" stroke-width="${t}"/>
             <path d="M20 60 L 52 20" fill="none" stroke="${cor}" stroke-width="${t}"/>
             <path d="M120 40 C 120 14, 138 0, 156 0 C 156 26, 142 40, 120 40 Z" fill="none" stroke="${cor}" stroke-width="${t}"/>`,
    brotos: `<path d="M30 90 C 30 60, 44 44, 60 44 C 60 70, 48 90, 30 90 Z" fill="none" stroke="${cor}" stroke-width="${t}"/>
             <path d="M60 44 C 76 44, 90 60, 90 90 C 72 90, 60 70, 60 44 Z" fill="none" stroke="${cor}" stroke-width="${t}"/>
             <path d="M60 90 L 60 120" fill="none" stroke="${cor}" stroke-width="${t}"/>`,
    ondas: `<path d="M0 30 Q 30 10, 60 30 T 120 30 T 180 30" fill="none" stroke="${cor}" stroke-width="${t}"/>
            <path d="M0 60 Q 30 40, 60 60 T 120 60 T 180 60" fill="none" stroke="${cor}" stroke-width="${t}"/>`,
    escamas: `<path d="M0 0 A 30 30 0 0 0 60 0" fill="none" stroke="${cor}" stroke-width="${t}"/>
              <path d="M30 0 A 30 30 0 0 0 90 0" fill="none" stroke="${cor}" stroke-width="${t}"/>
              <path d="M0 30 A 30 30 0 0 0 60 30" fill="none" stroke="${cor}" stroke-width="${t}"/>
              <path d="M30 30 A 30 30 0 0 0 90 30" fill="none" stroke="${cor}" stroke-width="${t}"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90" viewBox="0 0 120 90">${corpo[kind] ?? corpo.topo}</svg>`;
  // sem quebras de linha: um \n dentro de url("...") invalida a declaração CSS
  const url = svg
    .replace(/#/g, "%23")
    .replace(/"/g, "'")
    .replace(/\s+/g, " ")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E");
  return `data:image/svg+xml;charset=utf-8,${url}`;
};

export const patternUrl = (p: { kind: string; thickness: number; color: string }) =>
  svgDoPadrao(p.kind, p.thickness, p.color);

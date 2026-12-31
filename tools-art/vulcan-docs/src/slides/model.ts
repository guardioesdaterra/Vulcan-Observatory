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
};

export type Slide = {
  id: string;
  bg: string;
  els: El[];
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

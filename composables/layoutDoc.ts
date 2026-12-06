// Visual layout documents (hero shell, one canvas per highlight). The same allow-list code the Worker uses validates what is stored; the renderer validates again before showing anything.
import { cleanDoc, cleanElement, cleanSvg, safeUrl, embedUrl, LIMITS, EMBED_HOSTS } from '../workers/vulcan-api/layout-core.mjs'
export { cleanDoc, cleanElement, cleanSvg, safeUrl, embedUrl, LIMITS, EMBED_HOSTS }

export type ElType = 'text' | 'image' | 'svg' | 'video' | 'gif' | 'button' | 'shape' | 'embed' | 'html'
export interface Box { x: number; y: number; w: number; h: number; r: number; fs: number; hide: boolean }
export interface LayoutEl { id: string; type: ElType; name: string; z: number; locked: boolean; d: Box; m: Box | null; props: Record<string, any> }
export interface LayoutDoc { v: 1; els: LayoutEl[]; bg: { color: string; img: string; shade: number; replace: boolean; hideCard: boolean } }
export type Bp = 'd' | 'm'

export const emptyDoc = (): LayoutDoc => ({ v: 1, els: [], bg: { color: 'none', img: '', shade: 0, replace: false, hideCard: false } })
export const isEmptyDoc = (d?: LayoutDoc | null) => !d || (!d.els?.length && !d.bg?.img && !(d.bg?.shade > 0) && !d.bg?.hideCard)
export const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o))
export const uid = () => 'e' + Math.random().toString(36).slice(2, 9)

// Site palette: tokens only, so every colour stays inside the editorial scheme and works in both themes.
export const PALETTE: Record<string, { label: string; css: string }> = {
  ink: { label: 'Branco', css: '#ffffff' }, paper: { label: 'Papel', css: '#efeae2' }, lava: { label: 'Lava', css: '#ff4b1f' }, lava2: { label: 'Lava clara', css: '#ff8a63' },
  mute: { label: 'Cinza', css: 'rgba(255,255,255,.7)' }, dark: { label: 'Preto', css: '#0b0a08' }, none: { label: 'Nenhum', css: 'transparent' },
}
export const FONT_CSS: Record<string, string> = { serif: "var(--serif)", sans: "var(--sans)", mono: "ui-monospace,SFMono-Regular,Menlo,monospace", display: "var(--serif)" }

export function defaultEl(type: ElType, over: Partial<Box> = {}): LayoutEl {
  const base: Record<ElType, { d: Partial<Box>; props: Record<string, any>; name: string }> = {
    text: { name: 'Texto', d: { w: 34, h: 10, fs: 3.2 }, props: { text_pt: 'Novo texto', text_en: 'New text', font: 'serif', color: 'ink' } },
    button: { name: 'Botão', d: { w: 16, h: 6, fs: 1.1 }, props: { text_pt: 'Saiba mais', text_en: 'Learn more', font: 'sans', weight: 600, color: 'dark', bg: 'ink', radius: 99, align: 'center', upper: true, ls: 0.1, href: '#' } },
    image: { name: 'Imagem', d: { w: 28, h: 28 }, props: { src: 'img:sc-03', fit: 'cover', alt_pt: '', alt_en: '', radius: 0 } },
    gif: { name: 'GIF', d: { w: 24, h: 24 }, props: { src: '', fit: 'cover' } },
    svg: { name: 'SVG', d: { w: 16, h: 16 }, props: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#ff4b1f" stroke-width="6"/><path d="M30 62 50 28l20 34z" fill="#ff4b1f"/></svg>' } },
    video: { name: 'Vídeo', d: { w: 34, h: 20 }, props: { src: '', autoplay: true, loop: true, muted: true, controls: false, fit: 'cover' } },
    shape: { name: 'Forma', d: { w: 22, h: 14 }, props: { shape: 'round', bg: 'lava', opacity: 0.9, radius: 24 } },
    embed: { name: 'Incorporação', d: { w: 34, h: 22 }, props: { src: '', title: '' } },
    html: { name: 'HTML/JS', d: { w: 30, h: 20 }, props: { html: '<div style="font:600 18px system-ui;color:#fff;padding:12px">Bloco HTML isolado</div>' } },
  }
  const b = base[type]
  const d: Box = { x: 30, y: 30, w: 30, h: 12, r: 0, fs: 2, hide: false, ...b.d, ...over }
  return { id: uid(), type, name: b.name, z: 0, locked: false, d, m: null, props: { anim: 'none', delay: 0, opacity: 1, ...b.props } }
}

// Effective box of an element on a breakpoint: mobile falls back to desktop until it is edited separately.
export const boxOf = (e: LayoutEl, bp: Bp): Box => (bp === 'm' && e.m ? e.m : e.d)

// Image sources: site image id (img:<id>), an upload id (up:<id>, served by the API), a site path or https.
export function resolveSrc(v: string, base: { img: (n: string) => string; api: string; site: string }): string {
  if (!v) return ''
  if (v.startsWith('img:')) return base.img(v.slice(4))
  if (v.startsWith('up:')) return `${base.api}/api/media/${encodeURIComponent(v.slice(3))}`
  if (v.startsWith('/')) return base.site.replace(/\/$/, '') + v
  return v
}
export const svgData = (svg: string) => (cleanSvg(svg) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleanSvg(svg)) : '')

// Document of a sandboxed HTML/JS block. It runs in an iframe without allow-same-origin: no access to the page, cookies, storage or the admin session.
// The CSP inside blocks network requests from scripts and forms; images and media may only come from https.
export function sandboxDoc(html: string): string {
  const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https: data:; media-src https:; font-src https: data:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'"
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"><style>html,body{margin:0;height:100%;background:transparent;color:#fff;font:16px system-ui,sans-serif;overflow:hidden}</style></head><body>${html}</body></html>`
}
export const SANDBOX_ATTR = 'allow-scripts'

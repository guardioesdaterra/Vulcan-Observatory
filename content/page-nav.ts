// Section menu: every anchor of each page, grouped. Icons are 24x24 stroke paths.
import { XP_NAV, type XpNavGroup, type XpNavItem } from './explorar-nav'
export type { XpNavGroup, XpNavItem }
const I = {
  doc: 'M6 3h9l4 4v14H6V3zM14 3v5h5M9 12h7M9 16h7',
  pin: 'M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10zM12 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  city: 'M4 21V9l5-3v15M9 21V4l6 3v14M15 21v-9l5 2v7M3 21h18',
  map: 'M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4zM9 4v14M15 6v14',
  num: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  mtn: 'M2.5 20h19M4.6 20 9.4 9h5.2L19.4 20',
  layers: 'M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5',
  gem: 'M6 3h12l4 6-10 12L2 9l4-6zM2 9h20',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  news: 'M4 5h13v14H4V5zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z',
  cam: 'M4 8h3l1.5-2h7L17 8h3v11H4V8zM12 11a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-5 5-8 9-10',
  shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z',
  book: 'M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5z',
}
const it = (id: string, l: string, icon: string): XpNavItem => ({ id, l, icon })
export const HOME_NAV: XpNavGroup[] = [
  { g: 'Entrada', items: [it('manifesto', 'Manifesto', I.doc)] },
  { g: 'Território e água', items: [it('caldera', 'A caldeira', I.mtn), it('camadas', 'Camadas do vulcão', I.layers), it('terras-raras', 'A corrida das terras raras', I.gem), it('barragem', 'Barragem', I.drop)] },
  { g: 'Lugares e acervo', items: [it('cidades', 'Treze cidades', I.city), it('mapa-vivo', 'Mapa vivo', I.map), it('biblioteca', 'Biblioteca viva', I.book)] },
  { g: 'Agora e história', items: [it('news', 'Agora na região', I.news), it('diretorio', 'Diretório vivo', I.list), it('ciencia', 'Ciência', I.flask), it('historia', 'História das águas', I.clock), it('canais', 'Quem pode resolver', I.phone)] },
]
export const CITY_NAV: XpNavGroup[] = [
  { g: 'Cidade', items: [it('mp-resumo', 'Resumo', I.doc), it('mp-geopark', 'Geoparque', I.mtn), it('mp-aguas', 'Águas', I.drop), it('mp-protegidas', 'Áreas protegidas', I.shield)] },
  { g: 'Agora', items: [it('mp-noticias', 'Notícias', I.news), it('mp-camara', 'Câmara', I.city), it('mp-fotos', 'Fotos', I.cam), it('mp-vida', 'Espécies', I.leaf), it('mp-cultura', 'Cultura', I.pin)] },
  { g: 'Origem dos dados', items: [it('mp-fontes', 'Fontes', I.book)] },
]
export function navFor(path: string): XpNavGroup[] {
  const p = path.replace(/^\/Vulcan-Observatory/, '').replace(/\/+$/, '') || '/'
  if (p === '/') return HOME_NAV
  if (p === '/explorar') return XP_NAV
  if (p.startsWith('/municipio/')) return CITY_NAV
  return []
}

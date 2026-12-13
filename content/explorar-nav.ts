// Explorar sections in page order, grouped by theme. "id" is the element id on the page (see plugins/anchors.client.ts).
// Icons are 24x24 stroke paths.
export interface XpNavItem { id: string; l: string; icon: string; sub?: boolean }
export interface XpNavGroup { g: string; items: XpNavItem[] }
export const XP_NAV: XpNavGroup[] = [
  { g: 'Território', items: [
    { id: 'xp-regiao', l: 'A região', icon: 'M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.600-6 10-6 10zM12 8.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z' },
    { id: 'xp-municipios', l: 'Por município', icon: 'M4 21V9l5-3v15M9 21V4l6 3v14M15 21v-9l5 2v7M3 21h18' },
    { id: 'xp-unidades', l: 'Áreas protegidas', icon: 'M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6l7-3zM9 12l2 2 4-4' },
  ] },
  { g: 'Vida', items: [
    { id: 'xp-bio', l: 'Biodiversidade', icon: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-5 5-8 9-10' },
    { id: 'fauna', l: 'Fotos dos animais', sub: true, icon: 'M4 8h3l1.500-2h7L17 8h3v11H4V8zM12 11a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z' },
  ] },
  { g: 'Água e clima', items: [
    { id: 'xp-agua', l: 'Reservatórios do Rio Grande', icon: 'M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11zM9.500 15a2.500 2.500 0 0 0 2.500 2.500' },
    { id: 'xp-prata', l: 'Águas da Prata', icon: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.800 3h10.400A2 2 0 0 0 19 18l-5-9V3M7.500 15h9' },
    { id: 'xp-clima', l: 'Clima', icon: 'M7 15a4 4 0 1 1 1-7.900A5 5 0 0 1 17.500 9 3.500 3.500 0 0 1 17 16H7zM9 19l-1 2M13 19l-1 2M17 19l-1 2' },
  ] },
  { g: 'Mineração', items: [
    { id: 'xp-minerio', l: 'Direitos minerários', icon: 'M6 3h12l4 6-10 12L2 9l4-6zM2 9h20M9 3l3 6 3-6M12 21L9 9M12 21l3-12' },
    { id: 'processos', l: 'Processos minerários', icon: 'M6 3h9l4 4v14H6V3zM14 3v5h5M9 12h7M9 15.500h7M9 19h4' },
    { id: 'filme', l: 'O filme', icon: 'M3 5h18v14H3V5zM10 9l5 3-5 3V9z' },
  ] },
  { g: 'Diretório', items: [
    { id: 'dir', l: 'Diretório', icon: 'M8 6h13M8 12h13M8 18h13M3.500 6h.01M3.500 12h.01M3.500 18h.01' },
  ] },
]
export const XP_NAV_FLAT: XpNavItem[] = XP_NAV.flatMap((g) => g.items)

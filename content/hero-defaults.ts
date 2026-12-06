// Built-in hero highlights, in Portuguese (English comes from the i18n dictionary). The admin panel shows these as placeholders:
// a field left empty keeps the built-in text. "auto" slides fill title and text from live data when not overridden.
import { EN } from '~/content/i18n'
export interface HeroDef { id: string; label: string; img: string; kicker: string; title: string; text: string; cta: string; to: string; auto?: boolean }
export const HERO_DEFAULTS: HeroDef[] = [
  { id: 'agua', label: 'Água', img: 'sc-03', kicker: 'Água', title: 'Sete cidades, uma caldera', text: 'As nascentes do planalto e as cidades que dependem delas.', cta: 'Ver as cidades', to: '#cidades' },
  { id: 'barragem', label: 'Barragem', img: 'sc-13', kicker: 'Barragem em nível alto', title: 'Barragens em Caldas: alerta e emergência 1', text: 'Boletim da ANM, dados até 02/12/2026: BAR em Alerta, D4 e BNF em Emergência 1.', cta: 'Ver fontes', to: '#barragem' },
  { id: 'anm', label: 'Processos da ANM', img: 'sc-05', kicker: 'Terras raras', title: '(automático: número de processos ativos)', text: '(automático: processos com terras raras, fonte ANM)', cta: 'Ver os processos', to: '/explorar#processos', auto: true },
  { id: 'bio', label: 'Biodiversidade', img: 'field-sampling', kicker: 'Biodiversidade', title: '502 espécies de plantas na Serra da Pedra Branca', text: '6 endêmicas e 13 ameaçadas no estado, segundo De Rezende et al., 2013.', cta: 'Ver a biodiversidade', to: '/explorar#xp-bio' },
  { id: 'mapa', label: 'Mapa', img: 'sc-07', kicker: 'Mapa', title: 'Território em camadas', text: 'Processos da ANM, áreas protegidas e agentes culturais no mesmo mapa.', cta: 'Abrir o mapa', to: '/mapa' },
  { id: 'noticia', label: 'Manchete mais recente', img: 'sc-06', kicker: 'Agora na região', title: '(automático: manchete mais recente)', text: '(automático: fonte da manchete)', cta: 'Ler a matéria', to: '(automático: link da matéria)', auto: true },
  { id: 'post', label: 'Post mais recente', img: 'sc-06', kicker: 'Do Observatório', title: '(automático: post mais recente)', text: '(automático: resumo do post)', cta: 'Ler o post', to: '(automático: link do post)', auto: true },
  { id: 'pessoas', label: 'Pessoas', img: 'cheer-circle', kicker: 'Pessoas', title: 'Coletivos, espaços e movimentos', text: 'Quem já está cuidando do planalto, com link público.', cta: 'Ver o diretório', to: '#diretorio' },
]
export const heroEn = (pt: string) => EN[pt] ?? pt
export const HERO_IMAGES = ['sc-01', 'sc-02', 'sc-03', 'sc-04', 'sc-05', 'sc-06', 'sc-07', 'sc-08', 'sc-09', 'sc-10', 'sc-11', 'sc-13', 'field-sampling', 'cheer-circle', 'ceremony-joy', 'ceremony-lake', 'crew-group', 'smoke-ceremony', 'tree-climb', 'cities', 'agua-nao-de-minerio', 'rara-e-a-nossa', 'cop31-uganda-pavilion']
export interface HeroRow { id: string; position: number | null; hidden: boolean; img: string | null; kicker_pt: string | null; kicker_en: string | null; title_pt: string | null; title_en: string | null; text_pt: string | null; text_en: string | null; cta_pt: string | null; cta_en: string | null; to_url: string | null; ext: boolean; layout?: string | null; reel_url?: string | null }

// Merge the built-in slides with admin rows: rows override non-empty fields for the current language, can hide a slide, reorder it or add custom ones.
export function applyHero<T extends { id: string; img: string; kicker: string; title: string; text: string; to: string; ext?: boolean; cta?: string; layout?: string; reel?: string }>(base: T[], rows: HeroRow[], en: boolean): T[] {
  if (!rows?.length) return base
  const by = new Map(rows.map((r) => [r.id, r]))
  const pick = (r: HeroRow, k: 'kicker' | 'title' | 'text' | 'cta') => (en ? r[`${k}_en`] || null : r[`${k}_pt`] || null)
  const items = base.flatMap((s, i) => {
    const r = by.get(s.id)
    if (!r) return [{ pos: i * 10, s }]
    if (r.hidden) return []
    const o: T = { ...s, img: r.img || s.img, kicker: pick(r, 'kicker') || s.kicker, title: pick(r, 'title') || s.title, text: pick(r, 'text') || s.text, cta: pick(r, 'cta') || s.cta, to: r.to_url || s.to }
    if (r.to_url) o.ext = r.ext
    if (r.layout === 'reel' && r.reel_url) { o.layout = 'reel'; o.reel = r.reel_url }
    return [{ pos: r.position ?? i * 10, s: o }]
  })
  const known = new Set(base.map((s) => s.id))
  for (const r of rows) {
    if (known.has(r.id) || r.hidden) continue
    const title = pick(r, 'title') || r.title_pt || r.title_en, to = r.to_url
    if (!title || !to) continue
    items.push({ pos: r.position ?? 1000, s: { id: r.id, img: r.img || 'sc-03', kicker: pick(r, 'kicker') || r.kicker_pt || '', title, text: pick(r, 'text') || r.text_pt || '', to, ext: r.ext, cta: pick(r, 'cta') || r.cta_pt || undefined, ...(r.layout === 'reel' && r.reel_url ? { layout: 'reel', reel: r.reel_url } : {}) } as unknown as T })
  }
  return items.sort((a, b) => a.pos - b.pos).map((x) => x.s)
}

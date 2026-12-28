import { chamberSaveSource } from './reelDownload.mjs'

export const sessionId = 'camara-2026-12-10'
export const manifestUrl = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/manifest'
const mediaBase = 'https://vulcan-preview.earthguardians-host.workers.dev/videos/reels/'
const publicStatus = new Set(['ok', 'ready', 'final', 'done', 'published', 'live'])
export const categories = ['Empresa', 'Prefeitura', 'Vereadores', 'Coletivos e movimentos', 'Participação do público', 'Outras falas'] as const
export type Category = typeof categories[number]
export type Clip = { id: string; title: string; category: Category; entity: string; person: string; url: string; canonicalSave: boolean; note?: string }
type Assignment = [Category, string, string]
const terra = 'Terra Viva Água Rara', rara = 'Rara é a Vida', camara = 'Câmara Municipal'
const council = (name: string): Assignment => ['Vereadores', camara, name]
const movement = (entity: string, name: string): Assignment => ['Coletivos e movimentos', entity, name]
const danielle = movement(rara, 'Danielle Vilas Boas')
const stefano: Assignment = ['Prefeitura', 'Secretaria Municipal de Meio Ambiente', 'Stefano Zincone']
const bySpeaker = new Map<string, Assignment>([
  ['Márcia - Viridis', ['Empresa', 'Viridis', 'Márcia Mendes Cunha']], ['Stefano', stefano], ['Stefano Zincone', stefano],
  ['Tiago Braz', council('Tiago Braz')], ['Tiago Braz - REDE (convidado)', council('Tiago Braz')],
  ['Tiago Mafra', council('Tiago Mafra')], ['Tiago Mafra - PT (vereador)', council('Tiago Mafra')], ['Leitura por Tiago Mafra', council('Tiago Mafra')],
  ['Kleber Silva', council('Kleber Silva')], ['Pastora Mel', council('Pastora Mel')], ['Pastora Mel (UNIÃO)', council('Pastora Mel')],
  ['Danielle Vilas Boas', danielle], ['Danielle Vilas Boas - Agente Territorial', danielle],
  ['Isadora Bazilio - Terra Viva Água Rara', movement(terra, 'Isadora Bazilio')], ['Davi dos Reis', movement(terra, 'Davi dos Reis')], ['Davi dos Reis - Grupo Terra Viva Água Rara', movement(terra, 'Davi dos Reis')],
  ['Pedro Gustavo G. Andrade - Professor', movement('Projeto Manuelzão', 'Pedro Gustavo Andrade')],
  ['Reinaldo A. de Souza - Geógrafo', movement(rara, 'Reinaldo A. de Souza')],
  ['Daniel Tygel - Grupo Terra Viva Água Rara', ['Outras falas', 'Vínculo não confirmado neste corte', 'Daniel Tygel']],
  ['Manifestação do público', ['Participação do público', 'Plenário', 'Manifestação do público']],
])
const byCut = new Map<string, { file: string; assignment: Assignment; note?: string }>([
  ['26', { file: 'camara-2026-12-10-reel-26-34406f301ac1.mp4', assignment: council('Mesa / Comissão'), note: 'Leitura de justificativa e fala da mesa' }],
  ['32', { file: 'camara-2026-12-10-reel-32-279edfc50d50.mp4', assignment: danielle }],
  ['33', { file: 'camara-2026-12-10-reel-33-a91b11a8ff47.mp4', assignment: danielle }],
  ['41', { file: 'camara-2026-12-10-reel-41-77b959bad759.mp4', assignment: council('Mesa / Comissão'), note: 'Tiago Braz e Tiago Mafra' }],
  ['91', { file: 'camara-2026-12-10-reel-91-853f402c3ff7.mp4', assignment: council('Tiago Braz') }],
])
export function galleryClips(data: unknown): Clip[] {
  if (!data || typeof data !== 'object') return []
  const { session, reels } = data as { session?: string; reels?: Record<string, unknown>[] }
  if (session !== sessionId || !Array.isArray(reels)) return []
  const out = new Map<string, Clip>()
  const seen = new Set<string>(), repeated = new Set<string>()
  for (const r of reels) {
    if (!r || typeof r.id !== 'string' || !/^[a-z\d][a-z\d-]{0,89}$/.test(r.id)) continue
    if (seen.has(r.id)) { repeated.add(r.id); continue }
    seen.add(r.id)
    if (typeof r.file !== 'string' || !/^[a-z\d][a-z\d_-]{0,159}\.mp4$/i.test(r.file)) continue
    if (r.visibility != null && r.visibility !== 'public' || r.status != null && !publicStatus.has(String(r.status).toLowerCase())) continue
    const matches = Array.isArray(r.versions) ? r.versions.filter(x => x && x.key === r.active_version) : []
    const active = matches[0]
    if (matches.length !== 1 || !active || active.file !== r.file || (active.visibility != null && active.visibility !== 'public') || active.historical || active.public_selector === false) continue
    const title = typeof r.title === 'string' && r.title.trim() ? r.title.trim() : r.id
    const speaker = typeof r.speaker === 'string' ? r.speaker.trim() : ''
    const special = byCut.get(r.id.replace(`${sessionId}-reel-`, ''))
    const verified = special?.file === r.file ? special : undefined
    const [category, entity, person] = verified?.assignment ?? (special ? undefined : bySpeaker.get(speaker)) ?? ['Outras falas', 'Sem categoria confirmada', special ? 'Crédito a confirmar' : speaker || 'Sem identificação']
    const version = (typeof r.v === 'string' || typeof r.v === 'number') ? `?v=${encodeURIComponent(r.v)}` : ''
    out.set(r.id, { id:r.id, title, category, entity, person, url: mediaBase + r.file + version, canonicalSave: chamberSaveSource({
      file: r.file, v: typeof r.v === 'string' || typeof r.v === 'number' ? r.v : undefined,
      url: r.url == null ? undefined : 'custom', src: r.src == null ? undefined : 'custom',
      mp4: r.mp4 == null ? undefined : 'custom', download_url: r.download_url == null ? undefined : 'custom',
      active_version: active.key, versions: [active],
    }), note: verified?.note || (speaker === 'Leitura por Tiago Mafra' ? 'Leitura de pergunta recebida' : undefined) })
  }
  return [...out.values()].filter(clip => !repeated.has(clip.id))
}

import { parseReelIndex, REEL_KEY } from './publicReelIndex.mjs'
export const MANIFEST_URL = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/manifest'
const MEDIA = new URL(MANIFEST_URL).origin
const APPROVED_EVENTS = new Set(['camara-2026-12-10', 'almg-2025-11-18'])
const identity = r => `${r.eventId}:${r.id}`
const slug = s => typeof s === 'string' && s.length <= 80 && REEL_KEY.test(s)
export function currentReels(m) {
  const events = Array.isArray(m?.events) ? m.events : []
  const catalog = m?.session && Array.isArray(m.reels)
    ? [{ ...events.find(e => e?.id === m.session), id: m.session, reels: m.reels }, ...events.filter(e => e?.id !== m.session)] : events
  const rows = [], multiplicity = new Map()
  for (const e of catalog) for (const r of Array.isArray(e?.reels) ? e.reels : []) {
    if (slug(r?.id)) multiplicity.set(r.id, (multiplicity.get(r.id) || 0) + 1)
    if (!APPROVED_EVENTS.has(e.id) || !slug(r?.id) || !['ok','ready','final','done','published','live',undefined].includes(typeof r.status === 'string' ? r.status.toLowerCase() : r.status)) continue
    if (r.visibility != null && r.visibility !== 'public' || r.public_selector === false || r.historical || r.draft || r.held) continue
    const f = r.url || r.src || r.mp4 || (typeof r.file === 'string' && /^[\w.-]+\.mp4$/.test(r.file) ? `${MEDIA}/videos/reels/${r.file}` : '')
    let u; try { u = new URL(f) } catch { continue }
    const allowedMedia = /^\/videos\/reels\/[\w.-]+\.mp4$/.test(u.pathname) || (e.id === 'almg-2025-11-18' && /^\/api\/reels\/archive\/[\w.-]+\.mp4$/.test(u.pathname))
    if (u.origin !== MEDIA || u.username || u.password || u.hash || !allowedMedia || !/^(?:\?v=\d+)?$/.test(u.search)) continue
    const title = [r.title,r.label].find(x=>typeof x==='string' && x.trim())?.trim()
    const speaker = [r.speaker_name,r.speaker,r.name].find(x=>typeof x==='string' && x.trim())?.trim()
    if (!title || !speaker) continue
    rows.push({ eventId:e.id,id:r.id,title,speaker,url:u.toString(),eventLabel:typeof e.label==='string'?e.label:'',fallback:`/videos/?reel=${encodeURIComponent(r.id)}` })
  }
  return rows.filter(r=>multiplicity.get(r.id) === 1)
}
export function canonicalFor(row, input) {
  try {
    const r = parseReelIndex(input).find(x=>identity(x)===identity(row))
    return r ? `/posts/reels/${r.slug}/` : null
  } catch { return null }
}
export function hasPublicationProof(doc, expected) {
  const markers = doc.querySelectorAll('meta[name="vulcan-reel-publication" i]')
  return markers.length === 1 && markers[0].parentElement === doc.head && markers[0].getAttribute('content') === expected
}

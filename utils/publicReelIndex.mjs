export const REEL_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export function parseReelIndex(data) {
  if (!data || !Array.isArray(data.reels)) return []
  const rows = [], ids = new Set(), paths = new Set()
  for (const r of data.reels) {
    if (!r || r.status !== 'published' || ![r.slug,r.eventId,r.id].every(x=>typeof x==='string'&&x.length<=80&&REEL_KEY.test(x))) continue
    if (typeof r.title !== 'string' || !r.title.trim() || typeof r.speaker !== 'string' || !r.speaker.trim()) continue
    let url
    try { url = new URL(r.url) } catch { continue }
    if (url.origin !== 'https://vulcan-preview.earthguardians-host.workers.dev' || url.username || url.password || !/^\/videos\/reels\/[\w.-]+\.mp4$/.test(url.pathname) || !/^(?:\?v=\d+)?$/.test(url.search) || url.hash) continue
    const identity = `${r.eventId}:${r.id}`
    if (ids.has(identity) || paths.has(r.slug)) throw Error('Duplicate reel index entry')
    ids.add(identity); paths.add(r.slug)
    rows.push({ id: r.id, eventId: r.eventId, slug: r.slug, title: r.title.trim(), speaker: r.speaker.trim(), url: url.href, eventLabel: typeof r.eventLabel==='string'?r.eventLabel:'', eventDate: typeof r.eventDate==='string'?r.eventDate:'', caption: typeof r.caption==='string'?r.caption:'' })
  }
  return rows
}

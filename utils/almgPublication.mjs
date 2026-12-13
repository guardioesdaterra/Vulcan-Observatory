export const ALMG_ID = 'almg-2025-11-18'
const path = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/archive/'
export function almgReady(event, revision) {
  return /^[a-f0-9]{64}$/.test(revision || '') && event?.id === ALMG_ID && event.publication_revision === revision && Array.isArray(event.reels) && event.reels.length === 27 && event.reels.every((r,i) => {
    const id = `${ALMG_ID}-reel-${String(i+1).padStart(2,'0')}`, url = `${path}${id}.mp4`
    return r?.id === id && r.status == null && (r.visibility == null || r.visibility === 'public') && !r.historical && !r.draft && !r.held && r.public_selector !== false && r.url === url && r.download_url === url + '?download=1'
  })
}

// Do not carry attribution across a replacement until it is verified against that MP4.
export function almgCutLabel(index, locale) {
  return `${locale === 'en' ? 'Clip' : 'Corte'} ${String(index + 1).padStart(2, '0')} · ALMG`
}

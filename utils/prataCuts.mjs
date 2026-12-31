export const PRATA_COLLECTION = 'prata-ativa-2024'
export const PRATA_FICHA = '/biblioteca/documentarios/prata-ativa/'
export const PRATA_MEDIA_ROOT = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/archive/'
export const PRATA_CATALOG = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/publications'
export const prataCutId = n => `${PRATA_COLLECTION}-reel-${String(n).padStart(2, '0')}`
export function parsePrataCuts(input, publication = '') {
  if (!/^[a-f0-9]{64}$/.test(publication) || !Array.isArray(input?.events)) return []
  const matches = input.events.filter(event => event?.id === PRATA_COLLECTION)
  if (matches.length !== 1) return []
  const [{ publication_revision, reels }] = matches
  if (publication_revision !== publication || !Array.isArray(reels) || reels.length !== 44) return []
  if (reels.some((row,i) => row?.id !== prataCutId(i+1) || row.url !== PRATA_MEDIA_ROOT + row.id + '.mp4' || row.download_url !== row.url + '?download=1')) return []
  return reels.map(({id},i) => ({ id, number: String(i+1).padStart(2,'0'), url: PRATA_MEDIA_ROOT + id + '.mp4' }))
}

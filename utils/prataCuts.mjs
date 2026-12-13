export const PRATA_COLLECTION = 'prata-ativa-2024'
export const PRATA_FICHA = '/biblioteca/documentarios/prata-ativa/'
export const PRATA_MEDIA_ROOT = 'https://vulcan-preview.earthguardians-host.workers.dev/api/library/documentaries/prata-ativa-2024/cuts/'
export const PRATA_CATALOG = PRATA_MEDIA_ROOT + 'catalog'
export const prataCutId = n => `${PRATA_COLLECTION}-reel-${String(n).padStart(2, '0')}`
export function parsePrataCuts(input) {
  if (input?.id !== PRATA_COLLECTION || !Array.isArray(input.cuts) || input.cuts.length !== 44) return []
  if (input.cuts.some((row,i) => row?.id !== prataCutId(i+1) || Object.keys(row).length !== 1)) return []
  return input.cuts.map(({id},i) => ({ id, number: String(i+1).padStart(2,'0'), url: PRATA_MEDIA_ROOT + id + '.mp4' }))
}

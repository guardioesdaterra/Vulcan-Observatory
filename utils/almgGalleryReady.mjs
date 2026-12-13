import { ALMG_ID, almgReady } from './almgPublication.mjs'

// Intentionally pending. Add positive, independent playback/attachment and
// thumbnail provenance for the final cohort in a separately reviewed change.
// The legacy Pages/Worker marker can match even while object playback is 404.
export const ALMG_GALLERY_RECEIPT = Object.freeze({ revision: '', readyIds: [] })

export function almgGalleryReadyIds(events, revision, receipt = ALMG_GALLERY_RECEIPT) {
  const matches = (Array.isArray(events) ? events : []).filter(event => event?.id === ALMG_ID)
  if (matches.length !== 1 || receipt?.revision !== revision || !almgReady(matches[0], revision)) return new Set()
  const ids = receipt.readyIds
  if (!Array.isArray(ids) || ids.length > 27 || new Set(ids).size !== ids.length || ids.some(id => !/^almg-2025-11-18-reel-(0[1-9]|1[0-9]|2[0-7])$/.test(id))) return new Set()
  return new Set(ids)
}

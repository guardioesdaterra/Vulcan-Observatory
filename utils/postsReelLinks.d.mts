export type CurrentReel = { eventId: string; id: string; title: string; speaker: string; url: string; eventLabel: string; fallback: string }
export const MANIFEST_URL: string
export function currentReels(m: unknown): CurrentReel[]
export function canonicalFor(row: CurrentReel, input: unknown): string | null
export function hasPublicationProof(doc: Document, expected: string): boolean

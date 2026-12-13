export const REEL_KEY: RegExp
export type PublicReel = { id: string; eventId: string; slug: string; title: string; speaker: string; url: string; eventLabel: string; eventDate: string; caption: string }
export function parseReelIndex(data: unknown): PublicReel[]

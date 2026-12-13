export const PRATA_COLLECTION: string
export const PRATA_FICHA: string
export const PRATA_MEDIA_ROOT: string
export const PRATA_CATALOG: string
export type PrataCut = { id: string; number: string; url: string }
export function prataCutId(n: number): string
export function parsePrataCuts(input: unknown, publication?: string): PrataCut[]

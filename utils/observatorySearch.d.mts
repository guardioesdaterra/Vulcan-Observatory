export type SearchQuote = { before: string; match: string; after: string }
export type SearchHit = { score: number; quote: SearchQuote }
export function normalizeSearch(value: string): string
export function matchLabel(label: string, query: string, keywords?: string): number
export function searchText(text: string, query: string): SearchHit | null
export function bestPassage(passages: (string | null | undefined)[], query: string): SearchHit | null
export function rankSearch<T extends { score: number; kind: string; label: string; order?: number }>(items: T[], limits: Partial<Record<T['kind'], number>>, total?: number): T[]

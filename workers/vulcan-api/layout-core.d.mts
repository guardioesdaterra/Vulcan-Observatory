export const LIMITS: { elements: number; docBytes: number; text: number; html: number; svg: number; url: number; name: number }
export const SCOPE_RE: RegExp
export const TYPES: string[]
export const EMBED_HOSTS: string[]
export function safeUrl(v: unknown, o?: { allowId?: boolean; allowHash?: boolean }): string
export function embedUrl(v: unknown): string
export function cleanSvg(v: unknown): string
export function cleanElement(e: unknown): any
export function cleanDoc(doc: unknown): { doc?: any; error?: string }

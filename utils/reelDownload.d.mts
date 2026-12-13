export const reelDownloadCap: number
export function chamberDownloadUrl(event: string, id: string, available: boolean, alternate: boolean): string
export function fetchReelDownload(url: string, signal: AbortSignal, fetcher?: typeof fetch, cap?: number): Promise<Blob>

type Source = { url?: string; src?: string; mp4?: string; download_url?: string; file?: string; active_version?: string; v?: string | number; versions?: { key?: string; file?: string; v?: string | number; historical?: boolean; visibility?: string; public_selector?: boolean }[] }
export function chamberSaveSource(reel: Source): boolean

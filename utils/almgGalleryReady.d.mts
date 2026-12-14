export const ALMG_GALLERY_RECEIPT: Readonly<{ revision: string; readyIds: string[] }>
export function almgGalleryReadyIds(events: unknown, revision: string, receipt?: Readonly<{ revision: string; readyIds: string[] }>): Set<string>

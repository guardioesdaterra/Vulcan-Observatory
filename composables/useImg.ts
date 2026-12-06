// Public image URL that respects the site base path. Ids starting with "up-" are admin uploads: their URL comes from the API (Supabase Storage), kept in shared state.
export type HeroUp = { id: string; url: string; alt_pt?: string | null; alt_en?: string | null; credit?: string | null }
export const useHeroUploads = () => useState<Record<string, HeroUp>>('vo-hero-up', () => ({}))
export const useImg = () => { const b = useRuntimeConfig().app.baseURL; const up = useHeroUploads(); return (n: string) => (n.startsWith('up-') ? up.value[n]?.url || `${b}img/sc-03.webp` : n.startsWith('/') ? `${b.replace(/\/$/, '')}${n}` : `${b}img/${n}.webp`) }

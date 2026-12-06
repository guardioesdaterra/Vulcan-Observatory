// Blog posts. Static JSON in public/data is the fallback; when the Vulcan API answers, the published
// posts from Supabase replace it, so admin edits show on the site.
export type PostSource = { name: string; url?: string; license?: string; collected_at?: string }
export type Post = {
  slug: string; title_pt: string; title_en?: string | null
  excerpt_pt?: string | null; excerpt_en?: string | null
  body_pt: string; body_en?: string | null
  cover?: string | null; video?: string | null; poster?: string | null; cover_alt_pt?: string | null; cover_alt_en?: string | null
  gallery?: { src: string; alt_pt?: string; credit?: string; post?: string }[] | null
  credit?: string | null; tags?: string[]; sources?: PostSource[]
  highlight?: boolean; published_at?: string | null
}

export const postTitle = (p: Post, en: boolean) => (en ? p.title_en || p.title_pt : p.title_pt)
export const postExcerpt = (p: Post, en: boolean) => (en ? p.excerpt_en || p.excerpt_pt || '' : p.excerpt_pt || '')
export const postBody = (p: Post, en: boolean) => (en ? p.body_en || p.body_pt : p.body_pt)
export const postAlt = (p: Post, en: boolean) => (en ? p.cover_alt_en || p.cover_alt_pt || '' : p.cover_alt_pt || '')

const sortPosts = (list: Post[]) => [...list].sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))

export async function usePosts() {
  const base = useRuntimeConfig().app.baseURL
  const posts = useState<Post[]>('vo-posts', () => [])
  const loaded = useState<boolean>('vo-posts-loaded', () => false)
  const { data } = await useFetch<{ generated_at: string; posts: Post[] }>(`${base}data/posts.json`, { server: false, default: () => ({ generated_at: '', posts: [] }) })
  if (import.meta.client && !loaded.value) {
    loaded.value = true
    $fetch<{ posts: Post[] }>(`${useApiBase()}/api/posts`)
      .then((r) => { if (Array.isArray(r?.posts) && r.posts.length) posts.value = sortPosts(r.posts) })
      .catch(() => { /* keep the static file */ })
  }
  return computed<Post[]>(() => (posts.value.length ? posts.value : sortPosts(data.value?.posts ?? [])))
}

export function usePostCover() {
  const base = useRuntimeConfig().app.baseURL
  const up = useHeroUploads()
  return (cover?: string | null): string => {
    if (!cover) return ''
    if (cover.startsWith('up-')) return up.value[cover]?.url || ''
    if (cover.startsWith('/')) return base.replace(/\/$/, '') + cover
    return cover
  }
}

// Video URLs follow the same rules as covers (site path, up-id or https).
export function usePostVideo() {
  const coverFn = usePostCover()
  return (video?: string | null): string => coverFn(video)
}

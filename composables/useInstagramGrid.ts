// useInstagramGrid — dynamic, infinite-scroll grid loader for curated Instagram posts.
//
// Route chosen: Instagram's official embed (https://www.instagram.com/embed.js),
// the supported way to show public posts. NO scraping, no oEmbed (needs a Meta
// app token), no private/age-gated content.
//
// Limits of this route (by Instagram, not by us):
// - Only PUBLIC posts render. Deleted/private/age-gated posts show Instagram's
//   own "unavailable" notice inside the iframe.
// - The rendered card (image, caption, likes) lives inside Instagram's iframe.
//   We cannot extract images/text for custom thumbnails or the search index.
// - embed.js is a Meta third-party script: privacy blockers can stop it. When
//   that happens `scriptError` flips true and the grid shows link fallbacks.
// - Many embeds on one page are heavy: we render in batches (`pageSize`) on
//   scroll, and call `Embeds.process()` only for newly mounted blocks.
//
// Data: a CURATED list in public/data/instagram-posts.json (same pattern as
// entities.json), fed by admins or the moderation queue. No profile/hashtag
// auto-scraping (against Instagram terms and the project's permitted-sources rule).

export type InstagramPost = {
  id: string
  url: string // canonical public URL: https://www.instagram.com/p/<shortcode>/ or /reel/<shortcode>/
  author?: string // @handle, curated
  city?: string
  tags?: string[]
  source?: { name: string; url: string; license?: string; collected_at: string }
}

export type InstagramPostsFile = { generated_at: string; posts: InstagramPost[] }

declare global {
  interface Window {
    instgrm?: { Embeds?: { process?: () => void } }
  }
}

const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com'])

// Extract the /p/ or /reel/ shortcode from a public Instagram URL. Returns ''
// for anything else, so non-Instagram or profile URLs can never be embedded.
export function instagramShortcode(url: string): string {
  try {
    const u = new URL(url)
    if (!INSTAGRAM_HOSTS.has(u.hostname)) return ''
    const m = u.pathname.match(/^\/(p|reel|reels)\/([A-Za-z0-9_-]{5,20})/)
    return m ? `${m[1] === 'p' ? 'p' : 'reel'}/${m[2]}` : ''
  } catch {
    return ''
  }
}

// Loads embed.js once, client-side only. Resolves false when blocked/failed.
let embedLoader: Promise<boolean> | null = null
function loadEmbedScript(): Promise<boolean> {
  if (embedLoader) return embedLoader
  embedLoader = new Promise((resolve) => {
    if (window.instgrm?.Embeds?.process) return resolve(true)
    const s = document.createElement('script')
    s.src = 'https://www.instagram.com/embed.js'
    s.async = true
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.head.appendChild(s)
  })
  return embedLoader
}

// Curated list, fetched in the browser so the static build does not depend on it.
export async function useInstagramPosts() {
  const base = useRuntimeConfig().app.baseURL
  const { data } = await useFetch<InstagramPostsFile>(`${base}data/instagram-posts.json`, { server: false, default: () => ({ generated_at: '', posts: [] }) })
  return data
}

export function useInstagramGrid(posts: MaybeRefOrGetter<InstagramPost[]>, options: { pageSize?: number } = {}) {
  const pageSize = options.pageSize ?? 6
  const limit = ref(pageSize)
  const q = ref('')
  const city = ref('')
  const tag = ref('')

  const all = computed(() => toValue(posts).filter((p) => instagramShortcode(p.url) !== ''))
  const cities = computed(() => [...new Set(all.value.map((p) => p.city).filter((c): c is string => !!c))].sort())
  const tags = computed(() => [...new Set(all.value.flatMap((p) => p.tags ?? []))].sort())

  const filtered = computed(() => {
    const s = q.value.trim().toLowerCase()
    return all.value.filter((p) =>
      (!city.value || p.city === city.value) &&
      (!tag.value || (p.tags ?? []).includes(tag.value)) &&
      (!s || p.author?.toLowerCase().includes(s) || (p.tags ?? []).some((t) => t.toLowerCase().includes(s))),
    )
  })
  const visible = computed(() => filtered.value.slice(0, limit.value))
  const hasMore = computed(() => limit.value < filtered.value.length)
  const loadMore = () => { limit.value += pageSize }
  watch([q, city, tag], () => { limit.value = pageSize })

  // Official embed lifecycle. Embeds render only on the client.
  const mounted = ref(false)
  const scriptReady = ref(false)
  const scriptError = ref(false)
  onMounted(async () => {
    mounted.value = true
    scriptReady.value = await loadEmbedScript()
    scriptError.value = !scriptReady.value
    if (scriptReady.value) { await nextTick(); window.instgrm?.Embeds?.process?.() }
  })
  // Process embeds that mount with each new batch.
  watch(visible, async () => {
    if (!scriptReady.value) return
    await nextTick()
    window.instgrm?.Embeds?.process?.()
  })

  return { q, city, tag, cities, tags, filtered, visible, hasMore, loadMore, mounted, scriptReady, scriptError }
}

// useInstagramGrid — dynamic, infinite-scroll grid loader for curated Instagram posts.
//
// Tier C route: Meta's Instagram oEmbed endpoint, tokenless since 2026-06-15
// (https://developers.facebook.com/blog/post/2026/06/15/tokenless-access-to-meta-oembed-apis/).
// GET graph.facebook.com/<ver>/instagram_oembed?url=<post url> returns the embed HTML,
// no token and no App Review; it answers with CORS *, so the browser calls it directly.
// Terms (docs/instagram-platform/oembed): use only as a front-end view of the post, never
// extract, analyse or persist the response. So nothing is cached to disk or committed;
// only an in-memory map lives for the page session. Limit: 1,000 requests/hour per IP/app.
// Fallbacks, in order: oEmbed HTML, then the plain embed.js blockquote, then a link.
// NO scraping, no private/age-gated content.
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

export const OEMBED_VERSION = 'v25.0'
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

// oEmbed HTML per permalink, kept in memory for this page session only (terms: no persisting).
const oembedMemo = new Map<string, Promise<string>>()
export function fetchOembedHtml(url: string): Promise<string> {
  const hit = oembedMemo.get(url)
  if (hit) return hit
  const run = (async () => {
    try {
      const ctl = new AbortController()
      const t = setTimeout(() => ctl.abort(), 8000)
      const r = await fetch(`https://graph.facebook.com/${OEMBED_VERSION}/instagram_oembed?omitscript=true&url=${encodeURIComponent(url)}`, { signal: ctl.signal })
      clearTimeout(t)
      if (!r.ok) return ''
      const j = await r.json()
      return typeof j.html === 'string' && j.html.includes('instagram-media') ? j.html : ''
    } catch { return '' }
  })()
  oembedMemo.set(url, run)
  return run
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
  // oEmbed HTML for the visible batch (url -> html, '' when the endpoint failed).
  const html = reactive<Record<string, string>>({})
  const oembedFailed = ref(false)
  async function loadOembed(list: InstagramPost[]) {
    await Promise.all(list.filter((p) => !(p.url in html)).map(async (p) => {
      const h = await fetchOembedHtml(p.url)
      html[p.url] = h
      if (!h) oembedFailed.value = true
    }))
    await nextTick()
    if (scriptReady.value) window.instgrm?.Embeds?.process?.()
  }
  // Process embeds that mount with each new batch.
  watch(visible, async (v) => {
    if (!mounted.value) return
    await loadOembed(v)
  })
  onMounted(() => { loadOembed(visible.value) })

  return { q, city, tag, cities, tags, filtered, visible, hasMore, loadMore, mounted, scriptReady, scriptError, html, oembedFailed }
}

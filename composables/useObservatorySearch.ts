// The catalog reads only the existing public people/post endpoints and a static
// index of editions already published by Jornal. Search terms stay in the browser.
import type { Ref } from 'vue'
import { bestPassage, matchLabel, normalizeSearch, type SearchHit, type SearchQuote } from '~/utils/observatorySearch.mjs'
import { postBody, postExcerpt, postTitle, type Post } from '~/composables/usePosts'

type Profile = { slug: string; display_name: string; bio_pt?: string | null; bio_en?: string | null; city?: string | null; roles?: string[] }
type Edition = { pdf: string; data?: string; pages: { page: number; lines: string[] }[]; headlines?: string[]; label: string; city?: string; end: string }
type LoadState = 'idle' | 'loading' | 'ready' | 'error'
export type SearchEntry = { id: string; kind: 'profile' | 'post' | 'jornal'; label: string; sub: string; to: string; external?: true; quote?: SearchQuote; score: number; order?: number }
const validSlug = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9-]{1,80}$/.test(s)
const asset = (p: unknown, ext: 'pdf' | 'json'): p is string => typeof p === 'string' && new RegExp(`^jornal/(?:cidades/[a-z0-9-]+/)?jornal-vulcao-[a-z0-9-]+\\.${ext}$`).test(p)

export function useObservatorySearch(query: Ref<string>, posts: Readonly<Ref<Post[]>>) {
  const { locale } = useLocale()
  const base = useRuntimeConfig().app.baseURL
  const api = useApiBase()
  const people = useState<Profile[]>('vo-search-public-people', () => [])
  const editions = useState<Edition[]>('vo-search-public-editions', () => [])
  const peopleState = useState<LoadState>('vo-search-people-status', () => 'idle')
  const jornalState = useState<LoadState>('vo-search-jornal-status', () => 'idle')
  const { live: postState, fallback: fallbackState } = usePostLoadState()
  const pending = computed(() => [peopleState.value, jornalState.value].some((s) => s === 'idle' || s === 'loading') || postState.value === 'loading' || (postState.value === 'error' && fallbackState.value === 'loading'))
  const partial = computed(() => peopleState.value === 'error' || jornalState.value === 'error' || postState.value === 'error')
  const nq = computed(() => normalizeSearch(query.value))

  async function loadPeople() {
    if (peopleState.value === 'loading' || peopleState.value === 'ready') return
    peopleState.value = 'loading'
    try {
      const r = await $fetch<{ people: Profile[] }>(`${api}/api/people`, { timeout: 7000, retry: 0 })
      if (!Array.isArray(r?.people)) throw new Error('Invalid public profile list')
      people.value = markRaw(r.people.filter((p) => p && validSlug(p.slug) && typeof p.display_name === 'string').map(({ slug, display_name, city, roles, bio_pt, bio_en }) => ({ slug, display_name, city, roles, bio_pt, bio_en })))
      peopleState.value = 'ready'
    } catch { peopleState.value = 'error' }
  }
  async function loadJornal() {
    if (jornalState.value === 'loading' || jornalState.value === 'ready') return
    jornalState.value = 'loading'
    try {
      const r = await $fetch<{ version: number; issues: Edition[] }>(`${base}data/jornal-search.json`, { timeout: 7000, retry: 0 })
      if (r?.version !== 1 || !Array.isArray(r.issues)) throw new Error('Invalid Jornal search index')
      editions.value = markRaw(r.issues)
      jornalState.value = 'ready'
    } catch { jornalState.value = 'error' }
  }
  function load() {
    if (nq.value.length < 2) return
    void loadPeople()
    void loadJornal()
  }
  watch(() => nq.value.length >= 2, (active) => { if (active) load() })

  const matches = computed<SearchEntry[]>(() => {
    const q = nq.value
    if (q.length < 2) return []
    const en = locale.value === 'en'
    const rows: SearchEntry[] = []
    for (const p of people.value) {
      const label = p.display_name
      const bio = en ? p.bio_en || p.bio_pt : p.bio_pt
      const hit = bestPassage([label, bio, ...(p.roles ?? [])], q)
      const metaScore = p.city ? matchLabel(p.city, q) : 0
      if (hit || metaScore) rows.push({ id: `profile-${p.slug}`, kind: 'profile', label, sub: p.city || (en ? 'Public profile' : 'Perfil público'), to: `/pessoa/${p.slug}`, quote: hit?.quote, score: hit ? Math.max(matchLabel(label, q), hit.score) + 2 : 35 })
    }
    for (const p of posts.value) {
      if (!validSlug(p.slug)) continue
      const label = postTitle(p, en)
      const hit = bestPassage([label, postExcerpt(p, en), postBody(p, en)], q)
      const tag = p.tags?.find((value) => matchLabel(value, q) > 0)
      if (hit || tag) rows.push({ id: `post-${p.slug}`, kind: 'post', label, sub: ['Observatório do Vulcão', p.published_at?.slice(0, 10), !hit && tag ? `${en ? 'Tag' : 'Tema'}: ${tag}` : ''].filter(Boolean).join(' · '), to: `/post?id=${p.slug}`, quote: hit?.quote, score: hit ? Math.max(matchLabel(label, q), hit.score) : 35 })
    }
    const seen = new Set<string>()
    for (const [order, issue] of editions.value.entries()) {
      if (!asset(issue.pdf, 'pdf')) continue
      const label = `Jornal do Vulcão · ${issue.city || (en ? 'Region' : 'Região')}`
      let best: { hit: SearchHit; page: number } | null = null
      for (const page of issue.pages) {
        const hit = bestPassage(page.lines, q)
        if (!hit || (best && best.hit.score >= hit.score)) continue
        best = { hit, page: page.page }
        if (hit.score === 78) break
      }
      const data = asset(issue.data, 'json') ? issue.data : null
      const supplemental = data ? bestPassage(issue.headlines ?? [], q) : null
      const useData = supplemental && (!best || supplemental.score > best.hit.score)
      const hit = useData ? supplemental : best?.hit
      if (!hit) continue
      const { before, match, after } = hit.quote
      const signature = normalizeSearch(before + match + after).replace(/…/g, '')
      const dedupe = `${issue.city || ''}|${signature}`
      if (seen.has(dedupe)) continue
      seen.add(dedupe)
      const sub = `${issue.label} · ${useData ? (en ? 'Edition data' : 'Dados da edição') : `PDF, p. ${best?.page}`}`
      rows.push({ id: `journal-${issue.pdf}`, kind: 'jornal', label, sub, to: `${base}${useData ? data : `${issue.pdf}#page=${best?.page}`}`, external: true, quote: hit.quote, score: hit.score, order })
    }
    return rows
  })
  return { matches, pending, partial, load }
}

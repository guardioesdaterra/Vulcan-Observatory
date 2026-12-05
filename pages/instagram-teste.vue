<template>
  <main class="igt">
    <div class="chap mono"><b>TEST</b><i /><span>Instagram by handle</span></div>
    <h1 class="display big">@{{ handle || '…' }}</h1>
    <p class="mono mut">Experimental page, not linked from the site. Handle in, links out, official embeds rendered. Reviewed by the owner only.</p>

    <div class="igt-bar">
      <input v-model="draft" class="igt-q" type="text" placeholder="instagram handle" @keyup.enter="run" />
      <button class="btn lava" :disabled="busy" @click="run">{{ busy ? '…' : 'Load' }}</button>
    </div>

    <ol class="igt-log mono">
      <li v-for="(s, i) in steps" :key="i" :class="s.ok ? 'ok' : 'no'"><b>{{ s.ok ? 'WORKED' : 'FAILED' }}</b> {{ s.name }}<span class="mut"> · {{ s.note }}</span></li>
    </ol>

    <section v-if="profileHtml" class="igt-sec">
      <div class="chap mono"><b>A</b><i /><span>Profile embed (oEmbed on the profile URL)</span></div>
      <div ref="profileEl" class="igt-profile" v-html="profileHtml" />
    </section>

    <section v-if="posts.length" class="igt-sec">
      <div class="chap mono"><b>B</b><i /><span>Post grid ({{ posts.length }} links from {{ source }})</span></div>
      <InstagramGrid :key="gridKey" :posts="posts" :page-size="9" />
    </section>

    <section class="igt-sec">
      <div class="chap mono"><b>C</b><i /><span>Paste post links (always works)</span></div>
      <textarea v-model="pasted" class="igt-ta" rows="4" placeholder="https://www.instagram.com/p/.../ one per line" />
      <button class="btn line" @click="usePasted">Render these links</button>
    </section>
  </main>
</template>

<script setup lang="ts">
useHead({ title: 'Instagram test', meta: [{ name: 'robots', content: 'noindex' }] })
const route = useRoute()
const draft = ref(String(route.query.h ?? 'earthguardians_br'))
const handle = ref('')
const edge = String(route.query.edge ?? '')   // base URL of the deployed ig-crawl worker, optional
const steps = ref<{ ok: boolean; name: string; note: string }[]>([])
const posts = ref<InstagramPost[]>([])
const source = ref('')
const profileHtml = ref('')
const profileEl = ref<HTMLElement>()
const pasted = ref('')
const busy = ref(false)
const gridKey = ref(0)

async function embedScript() {
  if ((window as any).instgrm?.Embeds?.process) return true
  return await new Promise<boolean>((res) => { const s = document.createElement('script'); s.src = 'https://www.instagram.com/embed.js'; s.async = true; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s) })
}
function setPosts(urls: string[], from: string) {
  posts.value = urls.map((url, i) => ({ id: String(i), url, author: handle.value })).filter((p) => instagramShortcode(p.url))
  source.value = from; gridKey.value++
}
function usePasted() {
  setPosts(pasted.value.split(/\s+/).filter(Boolean), 'pasted list')
  steps.value.push({ ok: posts.value.length > 0, name: 'Pasted links', note: `${posts.value.length} valid links` })
}

async function run() {
  busy.value = true; steps.value = []; posts.value = []; profileHtml.value = ''
  handle.value = draft.value.trim().replace(/^@/, '').toLowerCase()
  if (!/^[a-z0-9._]{1,30}$/.test(handle.value)) { steps.value.push({ ok: false, name: 'Handle', note: 'invalid' }); busy.value = false; return }

  // 1. Edge crawl of the public profile (experimental worker with cache).
  if (!edge) steps.value.push({ ok: false, name: 'Edge crawl of profile post links', note: 'worker not deployed (no ?edge= URL)' })
  else {
    try {
      const r = await fetch(`${edge}?handle=${handle.value}`)
      const j = await r.json()
      if (j.ok) { setPosts(j.links, `edge crawl, ${r.headers.get('x-cache') ?? ''}`); steps.value.push({ ok: true, name: 'Edge crawl of profile post links', note: `${j.links.length} links` }) }
      else steps.value.push({ ok: false, name: 'Edge crawl of profile post links', note: `blocked: ${j.reason}` })
    } catch { steps.value.push({ ok: false, name: 'Edge crawl of profile post links', note: 'worker unreachable' }) }
  }

  // 2. Official oEmbed on the profile URL: Meta accepts https://www.instagram.com/{username}.
  const html = await fetchOembedHtmlFor(`https://www.instagram.com/${handle.value}/`)
  if (html) {
    profileHtml.value = html
    await nextTick()
    const ok = await embedScript()
    ;(window as any).instgrm?.Embeds?.process?.()
    steps.value.push({ ok, name: 'Profile embed via oEmbed (official)', note: ok ? 'embed.js rendering the profile card in this browser' : 'embed.js blocked' })
  } else steps.value.push({ ok: false, name: 'Profile embed via oEmbed (official)', note: 'oEmbed returned nothing for this handle' })
  busy.value = false
}

// The grid helper only wraps oEmbed for post URLs; for a profile we call the same endpoint directly.
async function fetchOembedHtmlFor(url: string) {
  try {
    const r = await fetch(`https://graph.facebook.com/${OEMBED_VERSION}/instagram_oembed?omitscript=true&url=${encodeURIComponent(url)}`)
    if (!r.ok) return ''
    const j = await r.json()
    return typeof j.html === 'string' ? j.html : ''
  } catch { return '' }
}
onMounted(run)
</script>

<style scoped>
.igt { padding:8rem clamp(1rem,4vw,3.5rem) 6rem; min-height:100vh }
.igt-bar { display:flex; gap:.6rem; flex-wrap:wrap; margin:2rem 0 1rem }
.igt-q { flex:1 1 16rem; background:transparent; border:2px solid var(--ink); color:var(--ink); padding:.7rem 1rem; font:inherit; border-radius:999px; outline:none }
.igt-ta { width:100%; background:transparent; border:1px solid var(--line); color:var(--ink); padding:1rem; font:inherit; margin:.5rem 0 1rem }
.igt-log { list-style:none; padding:0; margin:1rem 0 2rem; display:grid; gap:.4rem }
.igt-log li b { margin-right:.6rem } .igt-log .ok b { color:#7bd88f } .igt-log .no b { color:var(--lava) }
.igt-sec { margin-top:3.5rem }
.igt-profile { max-width:36rem; background:var(--panel); border:1px solid var(--line); padding:1rem }
.igt-profile :deep(.instagram-media) { min-width:0 !important; max-width:100% !important; width:100% !important; margin:0 !important; box-shadow:none !important }
</style>

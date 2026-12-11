<template>
  <main class="person-page">
    <nav class="ps-nav"><span class="ps-back"><NuxtLink to="/pessoas" class="mono">{{ t('Pessoas') }}</NuxtLink><NuxtLink to="/explorar" class="mono">{{ t('Explorar') }}</NuxtLink></span><AddPersonBtn sm :text="t('Adicionar Pessoa')" /></nav>
    <p v-if="state === 'loading'" class="mono mut" role="status" aria-busy="true">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'missing'" class="mono mut" role="status">{{ t('Este perfil não existe ou ainda não foi aprovado.') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>

    <template v-else-if="person">
      <header class="ps-head">
        <span class="ps-photo" aria-hidden="true">
          <img v-if="photoSrc && !photoFailed" :src="photoSrc" alt="" @error="photoFailed = true" />
          <span v-else class="display">{{ initials }}</span>
        </span>
        <div class="ps-id">
          <p class="ps-kicker mono">{{ t('Perfil público') }}</p>
          <h1 class="display">{{ person.display_name }}</h1>
          <p class="mono ps-meta"><span v-for="r in person.roles" :key="r" class="role">{{ r }}</span><span v-if="person.city">{{ cityLabel(person.city) }}</span></p>
          <p v-if="com" class="ps-com"><NuxtLink to="/evento-12-dez" class="mono ps-com-b">{{ t('Comitiva do Vulcão') }} · 12/12</NuxtLink><template v-if="com.evidence?.length"><span class="mono mut small"> · {{ t('fonte') }}: </span><a v-for="e in com.evidence" :key="e.url" :href="e.url" target="_blank" rel="noopener" class="mono small ext-ind">{{ e.label }}</a></template></p>
          <div v-if="bio" class="ps-biow"><p id="ps-bio" class="ps-bio" :class="{ clamp: longBio && !bioOpen }">{{ bio }}</p>
            <button v-if="longBio" type="button" class="ps-more mono" :aria-expanded="bioOpen" aria-controls="ps-bio" @click="bioOpen = !bioOpen">{{ bioOpen ? t('Ler menos') : t('Ler mais') }}</button></div>
          <p v-if="linkList.length" class="ps-links">
            <a v-for="l in linkList" :key="l.url" :href="l.url" target="_blank" rel="noopener" class="mono ext-ind">{{ l.label }}</a>
          </p>
          <ul v-if="person.projects?.length" class="ps-projects">
            <li v-for="pr in person.projects" :key="pr.name">
              <b>{{ pr.name }}</b><span v-if="pr.role" class="mono mut"> · {{ pr.role }}</span>
              <a v-if="pr.source && pr.source.startsWith('https://')" :href="pr.source" target="_blank" rel="noopener" class="mono small ext-ind">{{ t('fonte') }}</a>
            </li>
          </ul>
          <div class="ps-contact">
            <EntityComment inline target-type="person" :target-id="person.id" :name="person.display_name" />
          </div>
          <p v-if="igPost" class="ps-credit mono">{{ t('Card') }}: @minasninja · <a :href="igPost" target="_blank" rel="noopener" class="ext-ind">{{ t('Ver post original') }}</a></p>
        </div>
      </header>

      <section v-if="cv.length" id="cv" class="ps-cv" aria-labelledby="ps-cv-h">
        <div class="ps-cv-top">
          <h2 id="ps-cv-h" class="mono">{{ t('Currículo por área') }}</h2>
          <NuxtLink class="btn sm line" :to="{ path: '/curriculo', query: { slug: person.slug } }">{{ t('Ver currículo completo') }}</NuxtLink>
        </div>
        <AreaSwitcher v-model="cvArea" :groups="cv" :showcase="showcase" :projects="myProjects" />
        <ShowcaseEditor v-if="canEdit" :person-id="person.id" :groups="cv" :showcase="showcase" :projects="myProjects" @saved="(v: Showcase) => (showcase = v)" />
      </section>

      <ProjectsList owner-type="person" :owner-id="person.id" />
      <PeopleConnections :slug="person.slug" :roles="person.roles || []" :city="person.city" />

      <div v-if="layoutDoc" class="ps-stage"><LayoutStage :doc="layoutDoc" :lang="locale" /></div>

      <section v-if="person.sources?.length" class="ps-src">
        <h2 class="mono">{{ t('Fontes') }}</h2>
        <ul>
          <li v-for="(s, i) in person.sources" :key="i">
            <a v-if="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.system || s.url }}</a>
            <span v-else>{{ s.system }}</span>
            <span class="mono mut"> · {{ [s.license, s.collected_at ? t('coletado em') + ' ' + s.collected_at : ''].filter(Boolean).join(' · ') }}</span>
          </li>
        </ul>
      </section>

      <EntityInbox v-if="canEdit" class="ps-inbox" target-type="person" :target-id="person.id" />

      <section v-if="canEdit || meState === 'out'" class="ps-edit" :aria-label="t('Gerenciar perfil')">
        <template v-if="canEdit">
          <p class="mono mut small">{{ t('Esta página é sua (ou você é admin). Monte-a no editor visual: textos, imagens, formas e blocos HTML/JS sempre isolados em sandbox.') }}</p>
          <button type="button" class="btn" @click="editor = true">{{ t('Editar minha página') }}</button>
        </template>
        <template v-else>
          <p class="mut">{{ t('É você? Entre com sua conta Google; quando um administrador ligar seu e-mail a este perfil, você edita a página por aqui.') }}</p>
          <NuxtLink to="/conta" class="btn line">{{ t('Entrar na conta') }}</NuxtLink>
        </template>
      </section>

      <div v-if="editor" class="ed" role="dialog" aria-modal="true" :aria-label="t('Editor visual do perfil')">
        <div class="ed-bar"><b class="display">{{ person.display_name }}</b><button type="button" class="btn sm line" @click="editor = false">{{ t('Voltar') }}</button></div>
        <p v-if="pubMsg" class="mono ed-msg">{{ pubMsg }}</p>
        <div class="ed-body">
          <LayoutEditor :scope="'page:pessoa:' + person.id" :ctx="edCtx" mode="suggest" :base-doc="layoutDoc" @submit="onEditorSubmit" />
        </div>
        <div v-if="pendingDoc" class="ed-pub">
          <p class="mono small">{{ t('Página montada. Publicar substitui a versão no ar e fica registrado no histórico.') }}</p>
          <div><button type="button" class="btn line sm" @click="pendingDoc = null">{{ t('Descartar') }}</button> <button type="button" class="btn sm" :disabled="publishing" @click="publish">{{ publishing ? t('Enviando…') : t('Publicar minha página') }}</button></div>
        </div>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
import { normalizeShowcase, type Showcase } from '~/composables/useShowcase'
import { normalizeCv, type CvGroup } from '~/composables/useCv'
import type { LayoutDoc } from '~/composables/layoutDoc'
import { fetchVulcanMe, vulcanApi, type VulcanMe } from '~/composables/useVulcanAuth'
const LayoutEditor = defineAsyncComponent(() => import('~/components/layout/LayoutEditor.vue'))
const { t, locale } = useLocale()
const props = defineProps<{ slug?: string; personId?: string }>()
const emit = defineEmits<{ resolved: [slug: string] }>()
const api = useApiBase()

type Person = { id: string; slug: string; display_name: string; bio_pt?: string | null; bio_en?: string | null; photo?: string | null; roles: string[]; city?: string | null; links: { label: string; url: string }[]; sources: { system: string; url?: string; license?: string; collected_at?: string }[]; projects?: { name: string; role?: string | null; source?: string | null }[] }
const state = ref<'loading' | 'missing' | 'error' | 'ok'>('loading')
const person = ref<Person | null>(null)
const HOSTS: Record<string, string> = { 'rede.florestaativista.org': 'Floresta Ativista', 'florestaativista.org': 'Floresta Ativista', 'earthguardians.org': 'Earth Guardians', 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'linkedin.com': 'LinkedIn', 'twitter.com': 'X', 'x.com': 'X', 'tiktok.com': 'TikTok', 'wikipedia.org': 'Wikipedia' }
function hostLabel(u: string): string { try { const h = new URL(u).hostname.replace(/^www\./, ''); return HOSTS[h] || HOSTS[h.split('.').slice(-2).join('.')] || h } catch { return '' } }
// Links arrive as plain URLs or {label,url}; always show a readable label and drop anything without a usable URL
const linkList = computed(() => ((person.value?.links || []) as unknown[]).map((l) => { const o = typeof l === 'string' ? { url: l, label: '' } : (l as { url?: string; label?: string }); return { url: String(o?.url || ''), label: String(o?.label || '').trim() || hostLabel(String(o?.url || '')) } }).filter((l) => /^https?:\/\//.test(l.url) && l.label))
const layoutDoc = ref<LayoutDoc | null>(null)
const cv = ref<CvGroup[]>([]), cvArea = ref('')
const showcase = ref<Showcase>({ areas: {} })
const myProjects = ref<{ id: string; slug: string; title: string; summary?: string | null; areas?: string[] | null }[]>([])
const editor = ref(false), pendingDoc = ref<LayoutDoc | null>(null), publishing = ref(false), pubMsg = ref('')
const me = ref<VulcanMe | null>(null), meState = ref<'me' | 'out' | 'offline'>('offline')

const en = computed(() => locale.value === 'en')
const bioOpen = ref(false)
const photoFailed = ref(false)
const initials = computed(() => (person.value?.display_name || '?').trim().split(/\s+/).slice(0, 2).map((n) => n[0]).join('').toUpperCase())
const longBio = computed(() => (bio.value || "").length > 420)
const bio = computed(() => (person.value ? (en.value ? person.value.bio_en || person.value.bio_pt : person.value.bio_pt) : ''))
const coverFn = usePostCover()
const photoSrc = computed(() => (person.value ? coverFn(person.value.photo) : ''))
const { personBySlug: comitivaPeople } = useComitiva()
const com = computed(() => (person.value ? comitivaPeople.value.get(person.value.slug) ?? null : null))
const igPost = computed(() => person.value?.sources?.find((s) => s.system === 'instagram' && s.url)?.url || '')
const canEdit = computed(() => !!me.value && !!person.value && ((person.value as (Person & { mine?: boolean })).mine === true || me.value.isAdmin))
const edCtx = computed(() => ({ isShell: false, label: person.value?.display_name || '', img: '', kicker: '', title: person.value?.display_name || '', text: bio.value || '', cta: '' }))

let request = 0
async function load() {
  const seq = ++request
  person.value = null; cv.value = []; layoutDoc.value = null; cvArea.value = ''; myProjects.value = []
  editor.value = false; pendingDoc.value = null; pubMsg.value = ''; bioOpen.value = false; photoFailed.value = false
  if (!props.personId && !props.slug) { state.value = 'missing'; return }
  state.value = 'loading'
  try {
    const query = props.personId ? { id: props.personId } : { slug: props.slug }
    const r = await $fetch<{ person: Person & { claimed_by?: string; cv?: unknown; mine?: boolean }; cv?: unknown; layout: { doc: LayoutDoc } | null; area_settings?: unknown }>(`${api}/api/person`, { query })
    if (seq !== request) return
    if (!r.person?.slug) { state.value = 'missing'; return }
    person.value = { ...r.person, roles: r.person.roles || [] }
    cv.value = normalizeCv(r.cv ?? r.person.cv); layoutDoc.value = r.layout?.doc || null; state.value = 'ok'
    showcase.value = normalizeShowcase(r.person, r.area_settings)
    if (showcase.value.default_area && cv.value.some((g) => g.area === showcase.value.default_area)) cvArea.value = showcase.value.default_area
    emit('resolved', r.person.slug)
    $fetch<{ projects: typeof myProjects.value }>(`${api}/api/projects`, { query: { owner_type: 'person', owner_id: r.person.id } }).then((x) => { if (seq === request) myProjects.value = x.projects || [] }).catch(() => {})
  } catch (e: any) { if (seq === request) state.value = e?.response?.status === 404 ? 'missing' : 'error' }
}
function onEditorSubmit(doc: LayoutDoc) { pendingDoc.value = doc }
async function publish() {
  if (!pendingDoc.value || !person.value) return
  publishing.value = true; pubMsg.value = ''
  try {
    await vulcanApi('/profile/layout', { method: 'POST', body: { person_id: person.value.id, doc: pendingDoc.value } })
    layoutDoc.value = pendingDoc.value; pendingDoc.value = null; editor.value = false
    pubMsg.value = t('Publicado. Sua página já está no ar.')
  } catch (e: any) {
    const c = e?.response?._data?.error
    pubMsg.value = c === 'not_owner' ? t('Este perfil ainda não está ligado ao seu e-mail.') : c === 'not_approved' ? t('O perfil ainda aguarda aprovação de um administrador.') : t('Não foi possível publicar agora.')
  } finally { publishing.value = false }
}
onMounted(async () => {
  watch(() => [props.slug, props.personId], load, { immediate: true })
  const r = await fetchVulcanMe()
  meState.value = r.kind; if (r.kind === 'me') me.value = r.me
})
useHead(() => {
  const p = person.value
  if (!p) return { title: 'Perfil · Vulcan Observatory' }
  const desc = (bio.value || [p.roles?.join(', '), p.city].filter(Boolean).join(' · ')).slice(0, 200)
  const meta = [{ name: 'description', content: desc }, { property: 'og:title', content: `${p.display_name} · Vulcan Observatory` }, { property: 'og:description', content: desc }, { property: 'og:type', content: 'profile' }]
  if (photoSrc.value) {
    const image = new URL(photoSrc.value, 'https://guardioesdaterra.github.io/Vulcan-Observatory/').href
    meta.push({ property: 'og:image', content: image }, { name: 'twitter:image', content: image })
  }
  return { title: `${p.display_name} · Vulcan Observatory`, meta }
})
</script>

<style scoped>
main.person-page { width: 100%; min-width: 0; padding: clamp(7rem, 14vw, 10rem) var(--pad) calc(clamp(6rem, 10vw, 7rem) + var(--dock-h, 0px) + 1.5rem); max-width: 1160px; margin: 0 auto }
.ps-nav { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.3rem }
.ps-back { display: flex; gap: 1.2rem; flex-wrap: wrap } .ps-back a, .ps-nav a:not(.apb) { min-height: 44px; display: inline-flex; align-items: center }
.ps-nav a:not(.apb) { color: inherit; text-decoration: none; opacity: .75 } .ps-nav a:hover { opacity: 1 }
.ps-head { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: clamp(1.2rem, 4vw, 3.2rem); align-items: start; padding: clamp(1.35rem, 4.6vw, 3.8rem); margin: 0 0 clamp(2rem, 5vw, 4.2rem); background: radial-gradient(ellipse at top left, color-mix(in srgb, var(--acc) 10%, transparent), transparent 65%), var(--surface); border: 1px solid var(--hair); border-radius: clamp(20px, 3vw, 38px); box-shadow: 0 16px 42px color-mix(in srgb, var(--ink) 7%, transparent) }
.ps-photo { width: clamp(112px, 19vw, 218px); aspect-ratio: 1; border-radius: clamp(22px, 3vw, 36px); overflow: hidden; background: var(--paper); color: var(--acc-t); display: grid; place-items: center; border: 1px solid var(--hair) }
.ps-photo .display { font-size: clamp(2.4rem, 6vw, 5.2rem) }
.ps-photo img { width: 100%; height: 100%; object-fit: cover; display: block }
.ps-kicker { color: var(--acc-t); margin: .1rem 0 .55rem }
.ps-id { min-width: 0; overflow-wrap: anywhere }
.ps-id h1 { font-size: clamp(2.65rem, 8vw, 6.4rem); line-height: .95; margin: 0 0 .9rem }
.ps-meta { display: flex; flex-wrap: wrap; gap: .45rem; font-size: .72rem; letter-spacing: .055em; margin: 0 0 1.15rem }
.ps-meta span { border: 1px solid var(--hair); padding: .45rem .62rem; border-radius: 100px; color: var(--mut) }
.ps-meta .role { color: var(--acc-t) }
.ps-com { margin: -.4rem 0 1rem } .ps-com-b { color: var(--acc-t); text-decoration: none; border-bottom: 1px solid currentColor; padding-bottom: 4px; letter-spacing: .06em; text-transform: uppercase; font-size: .75rem } .ps-com a.small { margin-inline: .4rem }
.ps-bio { line-height: 1.6; max-width: 60ch; margin: 0 } .ps-bio.clamp { display: -webkit-box; -webkit-line-clamp: 6; -webkit-box-orient: vertical; overflow: hidden }
.ps-more { margin-top: .3rem; min-height: 44px; padding: 0 .2rem; background: none; border: 0; color: var(--acc-t); font-size: 0.8125rem; letter-spacing: .1em; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px; cursor: pointer }
.ps-contact { margin-top: 1rem }
.ps-links { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: 0 } .ps-links a { display: inline-flex; align-items: center; min-height: 44px; padding: .45rem .8rem; border: 1px solid var(--hair); border-radius: 99px; text-decoration: none } .ps-links a:hover { border-color: var(--acc-t) }
.ps-projects { list-style: none; padding: 0; margin: .9rem 0 0; display: grid; gap: .45rem; max-width: 60ch } .ps-projects b { font-weight: 500 } .ps-projects a { margin-left: .5rem } .ps-links a { color: inherit; font-size: 0.8125rem; letter-spacing: .08em; text-transform: uppercase }
.ps-stage { position: relative; aspect-ratio: 16/9; border: 1px solid var(--hair); border-radius: var(--r); overflow: hidden; margin-bottom: 2rem; background: #0b0a09 }
.ps-src h2 { font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7; margin: 0 0 .6rem }
.ps-src ul { margin: 0 0 2rem; padding-left: 1.1rem; line-height: 1.7 } .ps-src a { color: inherit }
.ps-edit { border-top: 1px solid var(--hair); padding-top: 1.4rem; display: grid; gap: .8rem; justify-items: start; padding-bottom: 4rem }
.ed { position: fixed; inset: 0; z-index: 60; background: var(--bg); display: flex; flex-direction: column }
.ed-bar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .8rem 1.2rem; border-bottom: 1px solid var(--hair) }
.ed-msg { margin: 0; padding: .4rem 1.2rem; color: var(--lava) }
.ed-body { flex: 1; min-height: 0; overflow: auto }
.ed-pub { display: flex; flex-wrap: wrap; gap: .8rem 1.2rem; align-items: center; justify-content: space-between; padding: .9rem 1.2rem; border-top: 1px solid var(--hair) } .ed-pub p { margin: 0 }
.ps-inbox { border-top: 1px solid var(--hair); padding-top: 1.4rem; margin-bottom: 2rem }
.ps-cv { scroll-margin-top: 6rem; border-top: 1px solid var(--hair); padding-top: 1.6rem; margin-bottom: 2.2rem }
.ps-cv-top { display: flex; flex-wrap: wrap; gap: .8rem 1.2rem; align-items: center; justify-content: space-between; margin-bottom: 1rem }
.ps-cv-top h2 { margin: 0; font: 400 clamp(1.9rem, 5vw, 3rem)/1 var(--display); letter-spacing: -.015em; text-transform: none } .ps-cv-top .btn { min-height: 44px }
@media (max-width: 640px) { .ps-head { grid-template-columns: minmax(0, 1fr) } .ps-photo { width: 104px } .ps-nav { gap: .4rem } }
</style>

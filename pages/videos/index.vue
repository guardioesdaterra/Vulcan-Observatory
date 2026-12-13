<template>
  <main class="videos-index">
    <VideosUniverse />
    <PageHead :kicker="kicker" :title="t('Vídeos')" :lede="t('Escolha um evento e uma pessoa para encontrar os vídeos. Abra um corte para assistir ou copiar o texto da publicação.')" />

    <p class="session-gallery-link"><NuxtLink to="/videos/10.12/">Galeria de 10/12 · seleção e downloads ↗</NuxtLink></p>
    <aside class="film-shelf" aria-labelledby="videos-documentary">
      <h2 id="videos-documentary" class="step-label mono">{{ locale === 'en' ? 'From the library' : 'Da Biblioteca' }}</h2>
      <NuxtLink to="/biblioteca/documentarios/prata-ativa/" class="film-card">
        <span class="ev-meta mono">{{ locale === 'en' ? 'Documentary · 2024' : 'Documentário · 2024' }}</span>
        <span class="ev-label">Prata Ativa <span aria-hidden="true">↗</span></span>
        <span class="film-card-sub">{{ locale === 'en' ? 'Water and radioactivity on the Alkaline Plateau' : 'Água e radioatividade no Planalto Alcalino' }}</span>
      </NuxtLink>
    </aside>
    <p v-if="events.length" class="step-label mono">01 · {{ t('Eventos') }}</p>
    <nav v-if="events.length" class="ev-switch" :aria-label="t('Escolha o evento')">
      <button
        v-for="ev in events"
        :key="ev.id"
        type="button"
        class="ev-btn"
        :class="{ on: selEvent === ev.id }"
        :aria-pressed="selEvent === ev.id"
        @click="selEvent = ev.id"
      >
        <span class="ev-label">{{ ev.label }}</span>
        <span class="ev-meta mono">{{ [fmtDate(ev.date), reelCount(ev.reels.length)].filter(Boolean).join(' · ') }}</span>
      </button>
    </nav>

    <div v-if="people.length" class="split">
      <aside ref="peopleDirectory" class="dir" aria-labelledby="reel-people-title">
        <p v-if="current.description" class="event-description">{{ current.description }}</p>
        <p class="step-label mono">02 · {{ t('Pessoas') }}</p>
        <h2 id="reel-people-title" class="visually-hidden">{{ t('Quem você quer assistir?') }}</h2>
        <label class="dir-select-label mono">
          {{ t('Escolha uma pessoa') }}
          <select class="dir-select" :value="selectedPerson?.id || ''" @change="choosePerson(($event.target as HTMLSelectElement).value)">
            <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }} · {{ reelCount(person.reels.length) }}</option>
          </select>
        </label>
        <ul class="dir-list">
          <li v-for="person in people" :key="person.id">
            <button type="button" class="dir-btn" :class="{ on: selectedPerson?.id === person.id }" :aria-pressed="selectedPerson?.id === person.id" @click="choosePerson(person.id)">
              <span class="dir-thumb">
                <img v-if="thumbFor(person.reels[0])" :src="thumbFor(person.reels[0])" alt="" loading="lazy" @error="hideThumb">
              </span>
              <span class="dir-text">
                <span class="serif">{{ person.name }}</span>
                <span class="dir-count mono">{{ reelCount(person.reels.length) }}</span>
              </span>
            </button>
          </li>
        </ul>
      </aside>

      <section v-if="selectedPerson" ref="watchPanel" class="watch" :aria-label="t('Grade de vídeos do evento')">

        <div class="clips-head">
          <p class="step-label mono">03 · {{ reelCount(selectedPerson.reels.length) }}</p>
          <button type="button" class="btn line reels-open" aria-haspopup="dialog" @click="openReels">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3" /><path d="M10.5 9.5v5l4-2.5-4-2.5Z" fill="currentColor" stroke="none" /></svg>
            {{ locale === 'en' ? 'Play all · Reels mode' : 'Assistir tudo · Modo reels' }}
          </button>
        </div>
        <ul v-if="selectedPerson.reels.length" class="clips">
          <li
            v-for="(v, i) in selectedPerson.reels"
            :key="v.id"
            class="clip"
            :class="{ on: activeReel?.id === v.id, pending: !v.ok }"
          >
            <button type="button" class="clip-hit" :title="[v.speaker, v.title].filter(Boolean).join(' · ')" :disabled="!v.ok" :aria-current="activeReel?.id === v.id ? 'true' : undefined" :aria-label="v.ok ? t('Assistir') + ': ' + [v.speaker, v.title].filter(Boolean).join(' · ') : v.speaker + ' — ' + t('Em finalização')" @click="watchReel(v)">
              <span class="clip-thumb">
                <img v-if="thumbFor(v)" :src="thumbFor(v)" alt="" loading="lazy" @error="hideThumb">
                <svg v-if="v.ok" class="clip-play" viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" /></svg>
              </span>
              <span class="clip-body">
                <span class="clip-idx mono">{{ String(i + 1).padStart(2, '0') }}</span>
                <span class="clip-title serif">{{ v.title || v.speaker }}</span>
                <span class="clip-foot mono">
                  <span v-if="v.duration" class="clip-dur">{{ v.duration }}</span>
                  <span v-if="v.versions.length > 1" class="clip-vers">{{ v.versions.length }} {{ t('versões') }}</span>
                  <span class="badge" :class="v.ok ? 'ok' : 'warn'">{{ v.ok ? t('Disponível') : t('Em finalização') }}</span>
                </span>
              </span>
            </button>
          </li>
        </ul>
        <p v-if="data.updated_at || data.generated_at" class="mono muted stage-note">{{ t('Atualizado em') }} {{ fmt(data.updated_at || data.generated_at) }}</p>
      </section>
    </div>
    <p v-else-if="status === 'idle' || status === 'pending'" class="mono muted stage-empty" role="status">{{ locale === 'en' ? 'Loading events…' : 'Carregando eventos…' }}</p>
    <div v-else-if="status === 'error'" class="stage-empty" role="status">
      <p>{{ locale === 'en' ? 'Events could not be loaded. You can still open the December 10 gallery above.' : 'Não foi possível carregar os eventos. A galeria de 10/12 continua disponível no link acima.' }}</p>
      <button type="button" class="btn line" @click="refresh()">{{ locale === 'en' ? 'Try again' : 'Tentar novamente' }}</button>
    </div>
    <p v-else class="mono muted stage-empty">{{ t('Os cortes estão saindo da edição um a um: cada vídeo aprovado entra nesta grade automaticamente.') }}</p>
    <ReelsFeed v-if="reelsOpen && feedReels.length" :reels="feedReels" :start-id="feedStartId" :event-label="current.label" :event-date="fmtDate(current.date) || current.date" :api="reelsApi" @close="closeFeed" />
  </main>
</template>

<script setup lang="ts">
import { chamberDownloadUrl, chamberSaveSource } from '~/utils/reelDownload.mjs'
// The grid reads the public reels manifest served by the Worker (written as the
// editors finalize each cut). No local manifest: new videos appear on their own.
// Reels are grouped per event; today's manifest carries a single session, and a
// future events[] shape drops in without changes to the grid.
type ReelVersion = { key?: string; file?: string; label?: string; v?: number | string; uploaded_at?: string; visibility?: string; historical?: boolean; public_selector?: boolean; speaker?: string; title?: string; caption?: string }
type Reel = {
  id?: string; speaker?: string; speaker_id?: string; speaker_name?: string; name?: string; title?: string; label?: string
  file?: string; url?: string; src?: string; mp4?: string; download_url?: string; v?: string | number
  duration?: number | string; duration_s?: number; status?: string
  caption?: string; posted?: boolean; instagram_url?: string; shared_variant_speaker?: boolean
  versions?: ReelVersion[]; active_version?: string
}
type ReelEvent = { id?: string; label?: string; name?: string; title?: string; description?: string; date?: string; reels?: Reel[] }
type Manifest = { session?: string; date?: string; updated_at?: string; generated_at?: string; reels?: Reel[]; events?: ReelEvent[] }

type ReelVM = {
  id: string; speaker: string; personId: string; personName: string; title: string; url: string; download: string; file: string
  duration: string; caption: string; instagram: string; ok: boolean; canonicalSave: boolean
  versions: { key: string; label: string; url: string; speaker: string; title: string; caption: string }[]; activeVersion: string
}
type EventVM = { id: string; label: string; description: string; date: string; reels: ReelVM[] }

const { t, locale } = useLocale()
const MANIFEST_URL = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/manifest'
const VIDEOS_BASE = 'https://vulcan-preview.earthguardians-host.workers.dev/videos/reels/'
// Keep the page mounted while the manifest loads, including on a locale remount.
const { data, refresh, status } = useLazyFetch<Manifest>(MANIFEST_URL, { server: false, timeout: 12000, default: () => ({ reels: [] }), getCachedData: () => undefined })

// New reels land on their own: refetch every 60s and when the tab regains focus.
onMounted(() => {
  const iv = setInterval(() => refresh(), 60_000)
  const onVis = () => { if (document.visibilityState === 'visible') refresh() }
  document.addEventListener('visibilitychange', onVis)
  onBeforeUnmount(() => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis) })
})

const fmtDur = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const mediaUrl = (file: string, version?: string | number) => VIDEOS_BASE + file.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/')
  + (version === undefined || version === '' ? '' : '?v=' + encodeURIComponent(version))
// Verified labels for the same people in the Câmara editor's catalog. Preserve
// distinct joint and group credits; never infer an identity from a partial name.
const camaraAliases: Record<string, string> = {
  'Davi dos Reis - Grupo Terra Viva Água Rara': 'Davi dos Reis',
  'Danielle Vilas Boas - Agente Territorial': 'Danielle Vilas Boas',
  'Tiago Mafra - PT (vereador)': 'Tiago Mafra',
  'Leitura por Tiago Mafra': 'Tiago Mafra',
  'Tiago Braz - REDE (convidado)': 'Tiago Braz',
  'Pastora Mel (UNIÃO)': 'Pastora Mel',
  Stefano: 'Stefano Zincone',
}
const mapReel = (r: Reel, i: number, eventId: string): ReelVM => {
  const speaker = r.speaker?.trim() || r.name?.trim() || t('Sem identificação')
  const personName = r.speaker_name?.trim() || (eventId === 'camara-2026-12-10' ? (camaraAliases[speaker] || speaker) : speaker)
  const url = r.url || r.src || r.mp4 || (r.file ? mediaUrl(r.file, r.v) : '')
  const ok = !!url && (r.status === undefined || ['ok', 'ready', 'final', 'done', 'published', 'live'].includes(String(r.status).toLowerCase()))
  return {
    id: r.id || `reel-${i}`,
    speaker,
    personId: r.speaker_id?.trim() || personName.normalize('NFC').toLocaleLowerCase('pt-BR'),
    personName,
    title: r.title || r.label || '',
    url,
    download: r.download_url || url,
    file: url.split('/').pop() || '',
    duration: typeof r.duration === 'number' ? fmtDur(r.duration) : (r.duration || (r.duration_s ? fmtDur(r.duration_s) : '')),
    caption: (r.caption || '').trim(),
    versions: (r.versions || []).map((x, xi) => ({ ...x, key: x.key || String.fromCharCode(65 + xi) })).filter((x) => {
      if (x.public_selector === false || x.historical || (x.visibility && x.visibility !== 'public')) return false
      const active = r.active_version || r.versions?.[0]?.key || 'A'
      if (x.key === active) return true
      // #91 A has incorrect attribution; keep it out even if it gets a label.
      if (r.id === 'camara-2026-12-10-reel-91' && active === 'B' && x.key === 'A') return false
      return !!x.speaker?.trim() || r.shared_variant_speaker === true
    }).map((x) => ({
      key: x.key,
      label: x.label || '',
      url: x.file ? mediaUrl(x.file, x.v) : '',
      speaker: (x.speaker || '').trim(),
      title: (x.title || '').trim(),
      caption: (x.caption || '').trim(),
    })).filter((x) => x.url),
    activeVersion: r.active_version || r.versions?.[0]?.key || 'A',
    instagram: (() => {
      if (!r.posted || !r.instagram_url) return ''
      try {
        const u = new URL(r.instagram_url)
        return u.protocol === 'https:' && (u.hostname === 'instagram.com' || u.hostname.endsWith('.instagram.com')) ? u.href : ''
      } catch { return '' }
    })(),
    canonicalSave: chamberSaveSource(r),
    ok,
  }
}

const dateOf = (s?: string) => (s || '').match(/(\d{4}-\d{2}-\d{2})/)?.[1] || ''
const events = computed<EventVM[]>(() => {
  const m = data.value
  const catalog = Array.isArray(m.events) ? m.events : []
  const legacy = m.session && Array.isArray(m.reels) ? { id: m.session, date: m.date, reels: m.reels } : null
  const raw: ReelEvent[] = legacy
    ? [{ ...catalog.find((e) => e.id === legacy.id), ...legacy, date: legacy.date || catalog.find((e) => e.id === legacy.id)?.date }, ...catalog.filter((e) => e.id !== legacy.id)]
    : catalog.length ? catalog : m.reels?.length ? [{ date: m.date, reels: m.reels }] : []
  return raw.map((e, ei) => {
    const id = e.id || `ev-${ei}`
    const reels = (e.reels || []).map((r, i) => mapReel(r, i, id))
    return {
      id,
      label: e.label || e.name || e.title || (id === 'camara-2026-12-10' ? t('Sessão da Câmara') : t('Evento')),
      description: e.description || (e.label && e.title && e.title !== e.label ? e.title : ''),
      date: e.date || dateOf(e.id),
      reels,

    }
  })
})
const selEvent = ref('')
watch(events, (list) => { if (list.length && !list.some((e) => e.id === selEvent.value)) selEvent.value = list[0].id }, { immediate: true })
const current = computed<EventVM>(() => events.value.find((e) => e.id === selEvent.value) || events.value[0] || { id: '', label: '', description: '', date: '', reels: [] })

type PersonGroup = { id: string; name: string; reels: ReelVM[] }
const people = computed(() => {
  const byPerson = new Map<string, PersonGroup>()
  for (const reel of current.value.reels) {
    const group = byPerson.get(reel.personId)
    if (group) group.reels.push(reel)
    else byPerson.set(reel.personId, { id: reel.personId, name: reel.personName, reels: [reel] })
  }
  return [...byPerson.values()].sort((a, b) => a.name.localeCompare(b.name, locale.value === 'en' ? 'en-US' : 'pt-BR'))
})
const personId = ref('')
// Selection always lands: when no person was explicitly picked (initial load,
// manifest refresh, event switch), the directory's first person is selected.
const selectedPerson = computed(() => people.value.find((p) => p.id === personId.value) || people.value[0])

// The inline player always has a reel loaded: the first ready cut of the
// selected person, or the cut the visitor explicitly picked.
const activeId = ref('')
const activeReel = computed<ReelVM | null>(() => {
  const reels = selectedPerson.value?.reels || []
  const picked = reels.find((v) => v.id === activeId.value && v.ok)
  return picked || reels.find((v) => v.ok) || null
})
const reelsOpen = ref(false)
const feedReels = shallowRef<ReelVM[]>([])
const feedStartId = ref('')
const route = useRoute()
const router = useRouter()
// The reel query param drives the overlay in BOTH directions: adding it
// opens the feed at that reel, removing it closes. Clicking a card pushes a
// history entry; closing goes back only for entries we pushed, otherwise it
// rewrites the current URL keeping every other param.
const feedPushed = ref(false)
const openFeed = (startId: string) => {
  if (!current.value.reels.some(v => v.ok)) return
  if (route.query.reel === startId) { reelsOpen.value = true; return }
  feedPushed.value = true
  router.push({ query: { ...route.query, reel: startId } })
}
const openReels = () => openFeed(activeReel.value?.id || '')
const closeFeed = () => {
  if (feedPushed.value) {
    feedPushed.value = false
    router.back()
  } else {
    const query = { ...route.query }
    delete query.reel
    router.replace({ query })
    reelsOpen.value = false
  }
}
// Covers deep links (fires once the client-side manifest lands), browser
// Back (param removed: close), and browser Forward (param restored: reopen).
watch([() => route.query.reel, events], async ([id]) => {
  if (typeof id !== 'string' || !id) { reelsOpen.value = false; return }
  if (!events.value.length) return
  const ev = events.value.find(e => e.reels.some(r => r.id === id))
  const reel = ev?.reels.find(r => r.id === id)
  if (!ev || !reel?.ok) return
  if (ev.id !== current.value.id) {
    selEvent.value = ev.id
    await nextTick()
  }
  personId.value = reel.personId
  feedReels.value = ev.reels.filter(x => x.ok)
  feedStartId.value = id
  reelsOpen.value = true
}, { immediate: true })
const watchPanel = ref<HTMLElement | null>(null)
const peopleDirectory = ref<HTMLElement | null>(null)
const choosePerson = async (id: string) => {
  personId.value = id
  activeId.value = ''
  await nextTick()
  // On the stacked (narrow) layout the player sits below the directory: bring
  // it into view. On the split layout it is already on screen.
  if (import.meta.client && window.matchMedia('(max-width: 1080px)').matches) {
    watchPanel.value?.scrollIntoView({ block: 'start' })
  }
}
const watchReel = (v: ReelVM) => {
  if (!v.ok) return
  activeId.value = v.id
  openFeed(v.id)
}
// Switching events clears the explicit pick; the computed fallback selects
// the new event's first person on its own.
watch(selEvent, () => { personId.value = ''; activeId.value = '' })
const reelCount = (n: number) => `${n} ${n === 1 ? t('vídeo') : t('vídeos')}`

// Real frames extracted from each published reel, served as static assets
// alongside the site. Reels published after the last frame batch simply fall
// back to the plain card until the next batch lands.
const appBase = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/')
const thumbFor = (v?: Pick<ReelVM, 'id'>) => v ? `${appBase}reels/thumbs/${encodeURIComponent(v.id)}.webp` : ''
const hideThumb = (e: Event) => { (e.target as HTMLImageElement | null)?.remove() }

// Alternate cuts may have separate copy. Never reuse the active post caption
// or headline for an alternate cut unless the manifest supplies it explicitly.
const verSel = ref<Record<string, string>>({})
const versionKey = (v: ReelVM) => `${current.value.id}:${v.id}`
const currentVer = (v: ReelVM) => {
  const selected = verSel.value[versionKey(v)]
  return v.versions.some((x) => x.key === selected) ? selected : v.activeVersion
}
const selVer = (v: ReelVM) => v.versions.find((x) => x.key === currentVer(v))
const isAlternate = (v: ReelVM) => !!selVer(v) && currentVer(v) !== v.activeVersion
const activeUrl = (v: ReelVM) => isAlternate(v) ? (selVer(v)?.url || v.url) : v.url
const downloadUrl = (v: ReelVM) => isAlternate(v) ? activeUrl(v) : v.download
const showSpeaker = (v: ReelVM) => selVer(v)?.speaker || v.speaker
const showTitle = (v: ReelVM) => selVer(v)?.title || (isAlternate(v) ? '' : v.title)
const showCaption = (v: ReelVM) => selVer(v)?.caption || (isAlternate(v) ? '' : v.caption)
const setVersion = (v: ReelVM, key: string) => { verSel.value[versionKey(v)] = key }
const saveUrl = (v: ReelVM) => chamberDownloadUrl(current.value.id, v.id, v.ok && v.canonicalSave, isAlternate(v) || activeUrl(v) !== v.url)
const reelsApi = { saveUrl, currentVer, isAlternate, activeUrl, downloadUrl, showSpeaker, showTitle, showCaption, activeFile: (v: ReelVM) => activeFile(v), setVersion, poster: thumbFor }
const activeFile = (v: ReelVM) => {
  const name = activeUrl(v).split(/[?#]/)[0].split('/').pop() || v.file
  try { return decodeURIComponent(name) } catch { return name }
}

const fmt = (d?: string) => d ? new Date(d).toLocaleDateString(locale.value === 'en' ? 'en-US' : 'pt-BR') : t('sem data')
const kicker = computed(() => events.value.length > 1
  ? `${events.value.length} ${t('eventos')}`
  : events.value[0] ? [events.value[0].label, fmtDate(events.value[0].date)].filter(Boolean).join(' · ') : t('Vídeos'))

const fmtDate = (d?: string) => d ? new Date(d + 'T12:00:00').toLocaleDateString(locale.value === 'en' ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

useHead({ title: 'Vídeos · Observatório do Vulcão' })
</script>

<style scoped>
main { position: relative; z-index: 1; color: #f7f2ea; --hair: rgba(243, 238, 231, .22); --mut: rgba(243, 238, 231, .68); --acc-t: #FDAA59 }

/* Event switch */
.ev-switch { display: flex; gap: .8rem; flex-wrap: wrap; margin-bottom: clamp(1.4rem, 3vw, 2.2rem) }
.ev-btn { display: flex; flex-direction: column; align-items: flex-start; gap: .3rem; padding: .9rem 1.3rem; border-radius: calc(var(--r) / 1.5); border: 1px solid rgba(253, 170, 89, .35); background: linear-gradient(160deg, rgba(13, 16, 32, .72), rgba(4, 6, 14, .6)); backdrop-filter: blur(14px) saturate(1.5); -webkit-backdrop-filter: blur(14px) saturate(1.5); color: #f7f2ea; cursor: pointer; text-align: left; transition: border-color .3s, box-shadow .3s, transform .3s; font: inherit }
.ev-btn:hover { border-color: #FDAA59; transform: translateY(-2px) }
.ev-btn.on { border-color: #FDAA59; box-shadow: 0 0 0 1px rgba(253, 170, 89, .35), 0 10px 34px rgba(253, 170, 89, .16); background: linear-gradient(160deg, rgba(253, 170, 89, .16), rgba(13, 16, 32, .7)) }
.ev-label { font-size: 1.05rem; letter-spacing: .01em; color: #fff4e2 }
.ev-meta { color: rgba(243, 238, 231, .78); font-size: .75rem; letter-spacing: .08em; text-transform: uppercase }
.ev-btn.on .ev-meta { color: #ffd9a8 }

.step-label { color: #ffd9a8; font-size: .77rem; letter-spacing: .12em; margin: 0 0 .65rem }
.event-description { color: #eee8df; max-width: 60ch; margin: 0 0 1.5rem }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0 }

/* Half-page split: people and entities on the left, player on the right. */
.split { display: grid; grid-template-columns: minmax(17rem, .85fr) minmax(0, 1.15fr); gap: clamp(1rem, 2.4vw, 1.6rem); align-items: start; margin-bottom: clamp(2rem, 5vw, 4rem) }

/* Left column: the directory of people. */
.dir { position: sticky; top: 5.25rem; max-height: calc(100dvh - 6.5rem); overflow: auto; scrollbar-width: thin; padding-right: .2rem }
.dir-select-label { display: none }
.dir-list { display: grid; gap: .5rem; padding: 0; margin: 0; list-style: none }
.dir-btn { display: grid; grid-template-columns: 4.4rem minmax(0, 1fr); align-items: center; gap: .75rem; width: 100%; padding: .5rem; text-align: left; color: #fff8ee; font: inherit; cursor: pointer; border: 1px solid rgba(253, 170, 89, .38); border-radius: 1rem; background: linear-gradient(145deg, rgba(26, 29, 48, .96), rgba(11, 13, 26, .94)); transition: border-color .25s, box-shadow .25s, transform .25s }
.dir-btn:hover { border-color: #FDAA59; transform: translateY(-1px) }
.dir-btn.on { border-color: #FDAA59; box-shadow: 0 0 0 1px rgba(253, 170, 89, .5), 0 10px 30px rgba(253, 170, 89, .14); background: linear-gradient(145deg, rgba(66, 42, 35, .96), rgba(21, 23, 40, .94)) }
.dir-btn:focus-visible { outline: 2px solid #FDAA59; outline-offset: 2px }
.dir-thumb { display: block; width: 4.4rem; height: 3.3rem; border-radius: .6rem; overflow: hidden; background: linear-gradient(160deg, #1a1d30, #0b0d1a) }
.dir-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; display: block }
.dir-text { display: grid; gap: .2rem; min-width: 0 }
.dir-text .serif { font-size: clamp(1.1rem, 1.6vw, 1.35rem); line-height: 1.12; overflow-wrap: anywhere }
.dir-count { font-size: .72rem; letter-spacing: .09em; color: #ffdaa9 }

/* Right column: the inline player. */
.watch { scroll-margin-top: 6rem; min-width: 0 }
.caption-text { margin: 0 0 1rem; color: #fdf6ec; font-size: .95rem; line-height: 1.55; white-space: pre-line; max-height: 16rem; overflow-y: auto }
.caption-copy { display: inline-flex; align-items: center; gap: .5rem; padding: 10px 18px; color: #ffd9a8; border-color: rgba(253, 170, 89, .55); min-height: 0 }

/* Clip cards: real frame on top, text on its own solid band below. */
.clips { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem }
.clip { position: relative; border-radius: calc(var(--r) / 1.5); overflow: hidden }
.clip-hit { display: flex; flex-direction: column; width: 100%; height: 100%; padding: 0; text-align: left; color: inherit; font: inherit; cursor: pointer; border: 1px solid rgba(253, 170, 89, .38); border-radius: inherit; background: linear-gradient(165deg, rgba(13, 16, 32, .96), rgba(4, 6, 14, .92)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .07); transition: transform .3s, border-color .25s, box-shadow .25s }
.clip-hit:not([disabled]):hover { transform: translateY(-3px); border-color: rgba(253, 170, 89, .8); box-shadow: 0 16px 40px rgba(0, 0, 0, .55), 0 0 26px rgba(253, 170, 89, .14) }
.clip-hit[disabled] { cursor: default; opacity: .55 }
.clip.on .clip-hit { border-color: #FDAA59; box-shadow: 0 0 0 1px rgba(253, 170, 89, .55), 0 12px 34px rgba(253, 170, 89, .16) }
.clip-thumb { position: relative; display: block; aspect-ratio: 4 / 5; overflow: hidden; background: linear-gradient(160deg, #14172a, #07080f) }
.clip-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 28%; display: block }
.clip-play { position: absolute; right: .7rem; bottom: .7rem; display: grid; place-items: center; width: 2.3rem; height: 2.3rem; padding: .55rem; border-radius: 50%; border: 1px solid rgba(253, 170, 89, .75); background: rgba(6, 8, 18, .72); color: #FDAA59; box-sizing: content-box; transition: transform .25s, background .25s }
.clip-hit:not([disabled]):hover .clip-play { transform: scale(1.08); background: rgba(253, 170, 89, .92); color: #200f00 }
.clip-body { display: flex; flex-direction: column; gap: .45rem; padding: .85rem .95rem 1rem; min-width: 0; flex: 1 }
.clip-idx { color: var(--acc-t); font-size: .78rem; letter-spacing: .12em }
.clip-title { font-size: clamp(1.05rem, 1.4vw, 1.25rem); line-height: 1.12; color: #fff8ee; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.clip-foot { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; font-size: .75rem; margin-top: auto }
.clip-dur { color: rgba(243, 238, 231, .85) }
.clip-vers { color: #ffd9a8; border: 1px solid rgba(253, 170, 89, .4); border-radius: 99px; padding: 2px 9px; font-size: .68rem; letter-spacing: .08em; text-transform: uppercase }
.clip-foot .badge.ok { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.badge { display: inline-block; border: 1px solid rgba(253, 170, 89, .45); border-radius: 99px; padding: 2px 9px; font-size: .68rem; letter-spacing: .08em; text-transform: uppercase; color: #ffd9a8 }
.badge.ok { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.stage-empty { padding: 2.2rem .5rem; margin: 0; text-transform: none; letter-spacing: .04em; font-size: .95rem }
.stage-note { margin: 1.2rem 0 0; color: var(--mut) }

/* Keyboard focus */
.clip-hit:focus-visible { outline: 2px solid #FDAA59; outline-offset: 2px }
.ev-btn:focus-visible { outline: 2px solid #FDAA59; outline-offset: 2px }

/* A/B version switch */

@media (max-width: 1080px) {
  .split { grid-template-columns: 1fr }
  .dir { position: static; max-height: none; overflow: visible; padding-right: 0 }
  .dir-list { display: none }
  .dir-select-label { display: grid; gap: .45rem; color: #ffd9a8; font-size: .77rem; letter-spacing: .12em; text-transform: uppercase; margin-bottom: 1.2rem }
  .dir-select { width: 100%; padding: .8rem .95rem; border-radius: .75rem; border: 1px solid rgba(253, 170, 89, .55); background: #0d1020; color: #fff8ee; font: inherit; text-transform: none; letter-spacing: normal }
  .clips { grid-template-columns: repeat(2, 1fr); gap: .75rem }
}
@media (max-width: 720px) {
  .clips { grid-template-columns: repeat(2, 1fr) }
  .clip-title { font-size: 1rem }
}
.reels-open.btn.line {
  align-self:flex-start; margin:0 0 .8rem;
  position:relative; z-index:4;
  background:#120e0b; color:#fff4e2; border-color:#bc8657;
}
.reels-open.btn.line:hover { background:#ffc381; color:#211207; border-color:#ffc381; }
.reels-open:focus-visible { outline:2px solid #ffce94; outline-offset:3px; }
.reels-open svg { flex:none; }
@media (max-width:800px) {
  /* The floating contribution button sits above the dock on phones. Leave room for both. */
  :global(html:has(.videos-index)) {
    --videos-controls-clearance:calc(max(var(--dock-h, 0px), env(safe-area-inset-bottom, 0px)) + 76px);
    scroll-padding-bottom:var(--videos-controls-clearance);
  }
  .watch { padding-bottom:var(--videos-controls-clearance); }
  .clip-hit { scroll-margin-bottom:.35rem; }
}
.clips-head { display:flex; align-items:baseline; justify-content:space-between; gap:1rem; flex-wrap:wrap }

.film-shelf { margin:1rem 0 clamp(1.6rem,4vw,2.2rem); }
.film-card {
  position:relative; display:grid; gap:.25rem; width:min(100%,28rem); padding:.75rem 1rem;
  text-decoration:none; border:1px solid #6b4e37; color:#fff4e2;
  background:linear-gradient(145deg,#21160f,#0d0b0a 70%);
  box-shadow:3px 3px #0009; scroll-margin-bottom:calc(var(--dock-h,0px) + 1rem);
  transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease;
}
.film-card::after { content:''; position:absolute; inset:3px 3px auto auto; width:10px; height:10px; border-top:2px solid #bc8657; border-right:2px solid #bc8657; pointer-events:none; }
.film-card:focus-visible { outline:2px solid #ffce94; outline-offset:3px; }
@media (hover:hover) and (pointer:fine) { .film-card:hover { border-color:#fdaa59; transform:translateY(-2px); box-shadow:3px 5px #754123; } }
@media (prefers-reduced-motion:reduce) { .film-card { transition:none; } .film-card:hover { transform:none; } }
.film-card-sub { color:#dec5b2; font-size:.82rem; line-height:1.25; }

/* Pixel-cut frames. Keep the text and thumbnails on separate surfaces. */
.ev-switch { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr)); max-width:46rem; }
.ev-btn, .dir-btn, .clip-hit {
  position:relative;
  border-radius:0;
  border-color:#57402e;
  background:linear-gradient(145deg,#1a1410,#090909 66%);
  box-shadow:inset 0 1px #ffffff0d, 3px 3px #0009;
  transition:background .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease;
}
.ev-btn::after, .dir-btn::after, .clip-hit::after {
  content:'';
  position:absolute;
  inset:3px 3px auto auto;
  width:10px;
  height:10px;
  border-top:2px solid #bc8657;
  border-right:2px solid #bc8657;
  pointer-events:none;
}
.ev-btn.on, .dir-btn.on, .clip.on .clip-hit {
  border-color:#fdaa59;
  background:linear-gradient(145deg,#2d1a10,#110d0a 72%);
  box-shadow:inset 3px 0 #fdaa59,3px 3px #6e3b1e;
}
.ev-label { font-weight:700; font-size:1rem; line-height:1.25; overflow-wrap:anywhere; }
.ev-meta { font-size:.73rem; color:#dec5b2; }
.ev-btn { min-height:64px; padding:.7rem .85rem; }
.dir-thumb, .clip-play, .clip { border-radius:0; }
.clip { overflow:visible; }
.clips { grid-template-columns:repeat(3,minmax(0,1fr)); }
.dir-select { border-radius:0; background:#130e0b; }
.clip-thumb { width:100%; border-bottom:1px solid #57402e; background:#17100b; }
.clip-body { width:100%; background:#0b0a09; }
.clip-title { overflow-wrap:anywhere; }
.clip-foot .badge, .clip-vers { border-radius:2px; }
.clip-play { top:.55rem; bottom:auto; right:.55rem; width:2.2rem; height:2.2rem; box-sizing:border-box; padding:.35rem; background:#120d09e8; box-shadow:3px 3px #0008; }
.ev-btn:focus-visible, .dir-btn:focus-visible, .clip-hit:focus-visible { outline:2px solid #ffce94; outline-offset:3px; }
@media (hover:hover) and (pointer:fine) {
  .ev-btn:hover, .dir-btn:hover, .clip-hit:not([disabled]):hover { border-color:#fdaa59; transform:translateY(-2px); box-shadow:3px 5px #754123; }
}
@media (hover:none) {
  .ev-btn:hover, .dir-btn:hover, .clip-hit:not([disabled]):hover, .clip-hit:not([disabled]):hover .clip-play { transform:none; }
}
@media (max-width:1080px) { .clips { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:370px) { .clip-body { padding:.55rem; } }
@media (prefers-reduced-motion:reduce) {
  .ev-btn, .dir-btn, .clip-hit, .clip-play { transition:none; }
  .ev-btn:hover, .dir-btn:hover, .clip-hit:not([disabled]):hover, .clip-hit:not([disabled]):hover .clip-play { transform:none; }
}
</style>

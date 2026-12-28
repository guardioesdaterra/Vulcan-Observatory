<template>
  <main class="watch-page">
    <div class="watch-shell">
      <header class="watch-mast">
        <div class="watch-brand"><span class="mark" aria-hidden="true" /><h1 class="display">{{ l('Vídeos', 'Videos') }}</h1><span class="micro mast-label">{{ l('Observatório do Vulcão', 'Vulcao Observatory') }}</span></div>
        <label class="collection"><span class="micro">{{ l('Coleção', 'Collection') }}</span><select :value="selEvent" @change="chooseCollection(($event.target as HTMLSelectElement).value)"><option v-for="item in collections" :key="item.id" :value="item.id">{{ item.label }}</option></select></label>
      </header>
      <div class="watch-layout">
        <section class="screen" :class="{ portrait: !!picked, 'has-poster': !!poster, 'is-playing': !!armed && !problem }" :aria-label="l('Player principal', 'Main player')">
          <div v-if="poster && !armed" class="ambient" aria-hidden="true"><img :src="poster" alt="" /></div>
          <img v-if="sourceUrl" class="source-still" :src="sourceStill" alt="" width="960" height="540" decoding="async" />
          <img v-if="poster && !armed" class="still" :src="poster" alt="" width="480" height="854" fetchpriority="high" decoding="async" @error="hidePoster" />
          <video v-if="armed && picked && !problem" :key="activeUrl(picked)" ref="media" class="watch-video" :src="activeUrl(picked)" controls playsinline preload="none" :aria-label="watchTitle" @error="problem = true" />
          <div v-if="!armed || problem" class="screen-center" :class="{ 'status-center': !picked || problem }">
            <template v-if="picked">
              <p v-if="problem" class="screen-msg" role="status">{{ l('Este vídeo não abriu.', 'This video did not load.') }}</p>
              <button type="button" class="play" :aria-label="problem ? l('Tentar reproduzir novamente', 'Try playback again') : l('Reproduzir vídeo', 'Play video')" @click="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l12-7z" fill="currentColor" /></svg><span>{{ problem ? l('Tentar de novo', 'Try again') : l('Assistir', 'Watch') }}</span></button>
            </template>
            <template v-else-if="sourceUrl">
              <span class="screen-dossier micro">{{ l('ARQUIVO ORIGINAL', 'ORIGINAL RECORD') }}</span>
              <a class="play" :href="sourceUrl" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l12-7z" fill="currentColor" /></svg><span>{{ l('Assistir na fonte', 'Watch at the source') }}</span></a>
            </template>
            <template v-else>
              <p class="screen-msg" role="status">{{ ready ? l('Não foi possível abrir o acervo.', 'The archive could not be loaded.') : l('Carregando o acervo…', 'Loading the archive…') }}</p>
              <button v-if="ready" type="button" class="screen-retry" @click="refresh()">{{ l('Tentar de novo', 'Try again') }}</button>
            </template>
          </div>
        </section>
        <aside class="watch-side">
          <div class="watch-info" aria-live="polite">
            <p class="micro watch-kicker"><i aria-hidden="true" /><span>{{ collectionKicker }}</span><span v-if="picked" class="watch-count">{{ formatN(position + 1) }} / {{ formatN(sequence.length) }}</span></p>
            <h2 class="display watch-title">{{ watchTitle }}</h2>
            <p v-if="picked && showSpeaker(picked)" class="watch-byline">{{ showSpeaker(picked) }}<template v-if="picked.duration"> <span aria-hidden="true">·</span> {{ picked.duration }}</template></p>
            <p v-else-if="sourceUrl" class="watch-byline">{{ l('A reprodução abre na fonte oficial.', 'Playback opens at the official source.') }}</p>
          </div>
          <nav v-if="picked" class="watch-nav" :aria-label="l('Sequência de vídeos', 'Video sequence')">
            <button type="button" :disabled="position <= 0" :aria-label="l('Corte anterior', 'Previous clip')" @click="step(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg></button>
            <div><span class="micro">{{ position + 1 < sequence.length ? l('A seguir', 'Up next') : l('Último corte', 'Last clip') }}</span><strong>{{ upcoming?.title || upcoming?.speaker || l('Fim da sequência', 'End of the sequence') }}</strong></div>
            <button type="button" :disabled="!upcoming" :aria-label="l('Próximo corte', 'Next clip')" @click="step(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5 7 7-7 7"/></svg></button>
          </nav>
          <div v-if="picked" class="watch-tools">
            <label class="select-clip"><span class="micro">{{ l('Ir para um corte', 'Jump to a clip') }}</span><select :value="picked.id" @change="selectClip(($event.target as HTMLSelectElement).value)"><option v-for="(clip,i) in sequence" :key="clip.id" :value="clip.id">{{ formatN(i+1) }} · {{ clip.title || clip.speaker }}</option></select></label>
            <button type="button" class="reels-mode" @click="openFeed(picked.id)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="m11 9 4 3-4 3z"/></svg>{{ l('Modo reels', 'Reels mode') }}</button>
          </div>
          <LazyChamberBulkDownloads v-if="isChamber && ready && chamberClips.length" :clips="chamberClips" :current-id="picked?.id" />
          <p v-else-if="isAlmg || isPrata" class="watch-byline source-note">{{ l('Os cortes em MP4 não estão disponíveis para download em massa. Consulte a fonte oficial e a ficha abaixo.', 'The MP4 clips are not available for bulk download. See the official source and record below.') }}</p>
          <div class="watch-links">
            <a v-if="cortaStudio" :href="cortaStudio">{{ l('Criar meus reels no Corta!', 'Make my own reels with Corta!') }}</a>
            <NuxtLink v-if="isChamber" to="/videos/10.12/">{{ l('Sessão completa e downloads', 'Full session and downloads') }}</NuxtLink>
            <NuxtLink v-if="isAlmg" to="/videos/almg/">{{ l('Ficha e fontes da ALMG', 'ALMG record and sources') }}</NuxtLink>
            <NuxtLink v-if="isPrata" to="/biblioteca/documentarios/prata-ativa/">{{ l('Ficha do documentário', 'Documentary record') }}</NuxtLink>
            <NuxtLink v-if="isPrata" to="/videos/prata-ativa/">{{ l('Cortes e disponibilidade', 'Clips and availability') }}</NuxtLink>
            <a v-if="isAlmg" href="https://www.almg.gov.br/participe/painel/19493" target="_blank" rel="noopener noreferrer">{{ l('Pauta oficial', 'Official agenda') }}</a>
          </div>
        </aside>
      </div>
      <section class="browse" aria-labelledby="browse-h">
        <header class="browse-head">
          <h2 id="browse-h" class="display">{{ l('Explorar o acervo', 'Browse the archive') }}</h2>
          <p class="micro">{{ l('Coleções e categorias', 'Collections and categories') }}</p>
        </header>
        <ul class="browse-cols">
          <li v-for="item in collectionCards" :key="item.id">
            <button type="button" class="browse-col" :class="{ on: item.id === selEvent }" :aria-pressed="item.id === selEvent" @click="chooseCollection(item.id)">
              <span class="micro">{{ item.dateLabel || l('Acervo', 'Archive') }}</span>
              <strong>{{ item.label }}</strong>
              <span class="browse-n">{{ formatN(item.count) }} {{ l('cortes', 'clips') }}</span>
            </button>
          </li>
        </ul>
        <div v-if="isChamber" class="browse-cats" role="group" :aria-label="l('Categorias da coleção', 'Collection categories')">
          <button type="button" :class="{ on: browseCat === '' }" :aria-pressed="browseCat === ''" @click="browseCat = ''">{{ l('Todas', 'All') }} <span>{{ formatN(chamberClips.length) }}</span></button>
          <button v-for="c in chamberCategories" :key="c.name" type="button" :class="{ on: browseCat === c.name }" :aria-pressed="browseCat === c.name" @click="browseCat = c.name">{{ c.name }} <span>{{ formatN(c.count) }}</span></button>
        </div>
        <ul v-if="browseClips.length" class="browse-list">
          <li v-for="clip in browseClips" :key="clip.id">
            <button type="button" :class="{ on: clip.id === picked?.id }" :aria-current="clip.id === picked?.id ? 'true' : undefined" @click="selectClip(clip.id)">
              <span class="browse-list-t">{{ clip.title }}</span>
              <span class="browse-list-p">{{ clip.person }}<template v-if="clip.entity"> · {{ clip.entity }}</template></span>
              <span v-if="clip.category" class="micro browse-list-c">{{ clip.category }}</span>
            </button>
          </li>
        </ul>
        <p v-else class="browse-note">{{ l('Nenhum corte nesta categoria.', 'No clips in this category.') }}</p>
      </section>
    </div>
    <ReelsFeed v-if="reelsOpen && feedReels.length" :key="feedStartId" :reels="feedReels" :start-id="feedStartId" :event-label="current.label" :event-date="fmtDate(current.date) || current.date" :api="isAlmg ? almgReelsApi : reelsApi" @close="closeFeed" />
  </main>
</template>

<script setup lang="ts">
import { chamberDownloadUrl, chamberSaveSource } from '~/utils/reelDownload.mjs'
import { almgGalleryReadyIds } from '~/utils/almgGalleryReady.mjs'
import { ALMG_ID, almgCutLabel } from '~/utils/almgPublication.mjs'
import { galleryClips, categories, type Category } from '~/utils/sessionGallery'
import { PRATA_DOCUMENTARY } from '~/content/prata-documentary'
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
type ReelEvent = { id?: string; label?: string; name?: string; title?: string; description?: string; date?: string; reels?: Reel[]; publication_revision?: string }
type Manifest = { session?: string; date?: string; updated_at?: string; generated_at?: string; reels?: Reel[]; events?: ReelEvent[] }

type ReelVM = {
  id: string; speaker: string; personId: string; personName: string; title: string; url: string; download: string; file: string
  duration: string; caption: string; instagram: string; ok: boolean; canonicalSave: boolean
  versions: { key: string; label: string; url: string; speaker: string; title: string; caption: string }[]; activeVersion: string
}
type EventVM = { id: string; label: string; description: string; date: string; reels: ReelVM[] }

const { t, locale } = useLocale()
const cortaStudio = import.meta.dev ? '' : useRuntimeConfig().app.baseURL + 'ferramentas/reels/'
const prataDoc = PRATA_DOCUMENTARY
const PRATA_ID = 'prata-ativa'
const CHAMBER_ID = 'camara-2026-12-10'
const almgRevision = useRuntimeConfig().public.almgPublication
const MANIFEST_URL = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/manifest'
const VIDEOS_BASE = 'https://vulcan-preview.earthguardians-host.workers.dev/videos/reels/'
const { data, status, refresh } = await useFetch<Manifest>(MANIFEST_URL, { server: false, default: () => ({ reels: [] }), getCachedData: () => undefined })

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
const mapReel = (r: Reel, i: number, eventId: string, archiveReady = false): ReelVM => {
  if (eventId === ALMG_ID) {
    const id = r.id || `reel-${i}`, url = archiveReady ? r.url || '' : ''
    return { id, title: almgCutLabel(i, locale.value), speaker: 'ALMG', personId: ALMG_ID, personName: 'ALMG', url, download: archiveReady ? r.download_url || '' : '', file: url.split('/').pop() || '', duration: '', caption: '', versions: [], activeVersion: 'A', instagram: '', canonicalSave: false, ok: !!url }
  }
  const speaker = r.speaker?.trim() || r.name?.trim() || t('Sem identificação')
  const personName = r.speaker_name?.trim() || (eventId === 'camara-2026-12-10' ? (camaraAliases[speaker] || speaker) : speaker)
  const url = r.url || r.src || r.mp4 || (r.file ? mediaUrl(r.file, r.v) : '')
  // ALMG metadata remains visible while its pinned MP4 objects fail verification.
  // Media actions return only after a reviewed pin update, not from manifest membership.
  const ok = (eventId !== ALMG_ID || archiveReady) && !!url && (r.status === undefined || ['ok', 'ready', 'final', 'done', 'published', 'live'].includes(String(r.status).toLowerCase()))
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
  const readyIds = almgGalleryReadyIds(raw, almgRevision)
  return raw.filter(e => e.id !== 'prata-ativa-2024').map((e, ei) => {
    const id = e.id || `ev-${ei}`
    const reels = (e.reels || []).map((r, i) => mapReel(r, i, id, readyIds.has(r.id || '')))
    return {
      id,
      label: e.label || e.name || e.title || (id === 'camara-2026-12-10' ? t('Sessão da Câmara') : t('Evento')),
      description: e.description || (e.label && e.title && e.title !== e.label ? e.title : ''),
      date: e.date || dateOf(e.id),
      reels,

    }
  })
})
const selEvent = ref(CHAMBER_ID)
const current = computed<EventVM>(() => events.value.find(e => e.id === selEvent.value) || { id: '', label: '', description: '', date: '', reels: [] })
const isPrata = computed(() => selEvent.value === PRATA_ID)
const isChamber = computed(() => selEvent.value === CHAMBER_ID)
const isAlmg = computed(() => selEvent.value === ALMG_ID)
const activeId = ref('')
const reelsOpen = ref(false)
const feedReels = shallowRef<ReelVM[]>([])
const feedStartId = ref('')
const router = useRouter()
const route = router.currentRoute
const ignoredReel = ref<string>()
const chooseEvent = (id: string) => {
  selEvent.value = id
  const reel = route.value.query.reel
  if (reel === undefined) return
  ignoredReel.value = typeof reel === 'string' ? reel : undefined
  feedPushed.value = false
  const query = { ...route.value.query }
  delete query.reel
  void router.replace({ query })
}
// The reel query param drives the overlay in BOTH directions: adding it
// opens the feed at that reel, removing it closes. Clicking a card pushes a
// history entry; closing goes back only for entries we pushed, otherwise it
// rewrites the current URL keeping every other param.
const feedPushed = ref(false)
const openFeed = (startId: string) => {
  if (!sequence.value.some(v => v.id === startId)) return
  if (route.value.query.reel === startId) {
    feedReels.value = sequence.value
    feedStartId.value = startId
    reelsOpen.value = true
    return
  }
  feedPushed.value = true
  router.push({ query: { ...route.value.query, reel: startId } })
}
const closeFeed = () => {
  if (feedPushed.value) {
    feedPushed.value = false
    router.back()
  } else {
    const query = { ...route.value.query }
    delete query.reel
    router.replace({ query })
    reelsOpen.value = false
  }
}
// Covers deep links (fires once the client-side manifest lands), browser
// Back (param removed: close), and browser Forward (param restored: reopen).
watch([() => route.value.query.reel, events], ([id]) => {
  if (typeof id !== 'string' || !id) { ignoredReel.value = undefined; reelsOpen.value = false; return }
  if (id === ignoredReel.value) return
  ignoredReel.value = undefined
  if (!events.value.length) return
  const ev = events.value.find(e => e.reels.some(r => r.id === id))
  const reel = ev?.reels.find(r => r.id === id)
  if (!ev || !reel) { reelsOpen.value = false; return }
  selEvent.value = ev.id
  activeId.value = reel.id
  const safe = ev.id === CHAMBER_ID ? new Set(galleryClips(data.value).map(v => v.id)) : null
  const playable = ev.reels.filter(x => x.ok && (!safe || safe.has(x.id)))
  if (!playable.includes(reel)) { reelsOpen.value = false; feedReels.value = []; return }
  feedReels.value = playable
  feedStartId.value = id
  reelsOpen.value = true
}, { immediate: true })
watch(selEvent, () => { activeId.value = ''; reelsOpen.value = false; browseCat.value = '' }, { flush: 'sync' })

// Real frames extracted from each published reel, served as static assets
// alongside the site. Reels published after the last frame batch simply fall
// back to the plain card until the next batch lands.
const appBase = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/')
const thumbFor = (v?: Pick<ReelVM, 'id'>) => v ? `${appBase}reels/thumbs/${encodeURIComponent(v.id)}.webp` : ''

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
// The old per-ID posters are not tied to the new ALMG media revisions.
const almgReelsApi = { ...reelsApi, poster: undefined }
const activeFile = (v: ReelVM) => {
  const name = activeUrl(v).split(/[?#]/)[0].split('/').pop() || v.file
  try { return decodeURIComponent(name) } catch { return name }
}

const fmtDate = (d?: string) => d ? new Date(d + 'T12:00:00').toLocaleDateString(locale.value === 'en' ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

const l = (pt: string, en: string) => locale.value === 'en' ? en : pt
const collections = computed(() => [
  { id: CHAMBER_ID, label: l('Câmara · 10/12', 'City Council · 12/10') },
  { id: ALMG_ID, label: l('ALMG · 18/11', 'ALMG · 11/18') },
  { id: PRATA_ID, label: 'Prata Ativa' },
  ...events.value.filter(e => e.id !== CHAMBER_ID && e.id !== ALMG_ID).map(e => ({ id: e.id, label: e.label })),
])
const ready = computed(() => status.value !== 'idle' && status.value !== 'pending')
const img = useImg()
const sourceStill = computed(() => img(isPrata.value ? 'sc-01' : 'agua-nao-de-minerio'))
const sourceUrl = computed(() => isPrata.value ? prataDoc.source : isAlmg.value ? 'https://www.youtube.com/watch?v=Ae3-z0W7oKM' : '')
const chamberClips = computed(() => galleryClips(data.value))
const chamberSafe = computed(() => new Set(chamberClips.value.map(v => v.id)))
const chamberCat = computed(() => new Map(chamberClips.value.map(c => [c.id, c.category] as const)))
const browseCat = ref<Category | ''>('')
const chamberCategories = computed(() => categories.map(name => ({ name, count: chamberClips.value.filter(c => c.category === name).length })).filter(x => x.count > 0))
const collectionCards = computed(() => collections.value.map(c => {
  const ev = events.value.find(e => e.id === c.id)
  const count = c.id === CHAMBER_ID ? chamberClips.value.length : ev ? ev.reels.filter(r => r.ok).length : 0
  return { id: c.id, label: c.label, dateLabel: ev?.date ? fmtDate(ev.date) : '', count }
}))
const browseClips = computed(() => isChamber.value
  ? chamberClips.value.filter(c => !browseCat.value || c.category === browseCat.value).map(c => ({ id: c.id, title: c.title, person: c.person, entity: c.entity, category: c.category as string }))
  : current.value.reels.filter(r => r.ok).map(r => ({ id: r.id, title: r.title || r.speaker, person: r.speaker, entity: '', category: '' })))
const sequence = computed(() => isPrata.value || isAlmg.value ? [] : current.value.reels.filter(v => v.ok && (!isChamber.value || (chamberSafe.value.has(v.id) && (!browseCat.value || chamberCat.value.get(v.id) === browseCat.value)))))
const picked = computed(() => sequence.value.find(v => v.id === activeId.value) || sequence.value[0] || null)
const position = computed(() => picked.value ? sequence.value.indexOf(picked.value) : -1)
const upcoming = computed(() => sequence.value[position.value + 1])
const formatN = (n: number) => String(n).padStart(2, '0')
const collectionKicker = computed(() => isChamber.value ? l('Câmara municipal · 10.12.2026', 'City Council · Dec 10, 2026') : isPrata.value ? l('Documentário · 2024', 'Documentary · 2024') : isAlmg.value ? l('Audiência pública · 18.11.2025', 'Public hearing · Nov 18, 2025') : current.value.label || l('Acervo do Vulcão', 'Vulcan Archive'))
const watchTitle = computed(() => picked.value ? showTitle(picked.value) || showSpeaker(picked.value) : isPrata.value ? 'Prata Ativa' : isAlmg.value ? l('Assembleia Legislativa de Minas Gerais', 'Minas Gerais Legislative Assembly') : l('Sessão da Câmara', 'City Council session'))
const poster = computed(() => picked.value && !missing.value.has(picked.value.id) ? thumbFor(picked.value) : '')
const missing = ref(new Set<string>())
function hidePoster() { if (picked.value) missing.value = new Set([...missing.value, picked.value.id]) }
const armedUrl = ref(''), problem = ref(false)
const armed = computed(() => !!picked.value && armedUrl.value === activeUrl(picked.value))
const media = ref<HTMLVideoElement | null>(null)
const dismissPlayer = () => { media.value?.pause(); armedUrl.value = ''; problem.value = false }
watch(reelsOpen, v => { if (v) dismissPlayer() })
async function play() {
  if (!picked.value) return
  problem.value = false
  armedUrl.value = activeUrl(picked.value)
  await nextTick()
  try { await media.value?.play() } catch { /* Native controls remain available if autoplay policy rejects play. */ }
}
function chooseCollection(id: string) { if (!collections.value.some(item => item.id === id)) return; dismissPlayer(); chooseEvent(id) }
function selectClip(id: string) { if (id !== picked.value?.id && sequence.value.some(v => v.id === id)) { dismissPlayer(); activeId.value = id } }
function step(offset: number) { const next = sequence.value[position.value + offset]; if (next) selectClip(next.id) }

definePageMeta({ dedicatedContribution: true })
useHead({ title: 'Vídeos · Observatório do Vulcão' })
</script>

<style scoped>
main.watch-page{--watch-ink:#fff2e9;--watch-muted:#cbb8ac;--watch-hot:#ff8058;--watch-line:#493026;--watch-grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='156' height='156'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='.12'/%3E%3C/svg%3E");position:relative;isolation:isolate;max-width:none;color:var(--watch-ink);padding:88px clamp(14px,4vw,64px) calc(55px + var(--dock-h,0px));background:#000;background-image:var(--watch-grain),radial-gradient(ellipse at 80% 20%,#1c0d08 0%,#000 61%);color-scheme:dark}
.watch-shell{max-width:1460px;margin:auto}.watch-mast{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:7px 12px;margin:0 0 12px}.watch-brand{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}.watch-brand h1{font-size:clamp(1.5rem,3vw,2.45rem);line-height:.98;margin:0}.mark,.watch-kicker i{flex:none;width:8px;height:8px;transform:rotate(45deg);background:var(--watch-hot)}
.micro{font:650 .60rem/1.25 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--watch-hot);overflow-wrap:anywhere}.mast-label{color:var(--watch-muted);font-size:.54rem;margin-inline-start:.4rem}
.collection{display:flex;flex-wrap:wrap;gap:4px 9px;align-items:center;min-width:0;max-width:100%}.collection select,.select-clip select{min-width:0;max-width:100%;min-height:44px;border:1px solid var(--watch-line);border-radius:999px;background:#130d0a;color:var(--watch-ink);padding:.34em .8em;font:620 .67rem/1.18 var(--sans);text-overflow:ellipsis}.collection select{width:clamp(170px,44vw,240px)}
.watch-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(15px,2.9vw,43px);min-width:0}
.screen{--stage-h:clamp(306px,61svh,640px);height:var(--stage-h);position:relative;display:grid;isolation:isolate;place-items:center;overflow:hidden;border:1px solid #523529;border-radius:clamp(15px,2.1vw,28px);background:var(--watch-grain),radial-gradient(ellipse at 40% 28%,#391d12,#0a0706 66%);min-width:0}
.screen.is-playing{background:#000}.ambient{position:absolute;z-index:-1;inset:0;overflow:hidden;pointer-events:none}.ambient img{width:100%;height:100%;object-fit:cover;filter:blur(32px) saturate(.48) brightness(.43);transform:scale(1.18)}
.source-still{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(.36) sepia(.2) brightness(.43);pointer-events:none}.still,.watch-video{position:absolute;width:100%;height:100%;inset:0;object-fit:contain;object-position:center}.still{pointer-events:none}.watch-video{background:#000}
.screen-center{display:grid;justify-items:center;align-content:center;gap:9px;z-index:2;max-width:100%;padding:12px;text-align:center}.screen-center.status-center{max-width:90%}.screen-msg{margin:0;font-size:.82rem;line-height:1.25}.screen-dossier{letter-spacing:.25em;color:#f9c2ab}.play{display:flex;align-items:center;justify-content:center;min-height:58px;max-width:100%;gap:8px;border:1px solid #f8b59a;border-radius:99px;padding:.4em .98em;background:#110806eb;color:#fff2e9;box-shadow:0 6px 23px #000b;cursor:pointer;text-decoration:none;text-align:center;font:700 .83rem/1.12 var(--sans);overflow-wrap:anywhere}.play svg{width:22px;height:22px;flex:none;color:#ff865f}.play:hover{border-color:#ff8058;background:#ff8058;color:#1a0802}.play:hover svg{color:inherit}.screen-retry{min-height:44px;border-radius:99px;border:1px solid #8a5642;background:#21110c;color:inherit;font:inherit;font-size:.73rem;cursor:pointer;padding:.35em .75em}
.watch-side{display:flex;flex-direction:column;justify-content:center;min-width:0;gap:clamp(12px,2vw,25px)}.watch-info{min-width:0}.watch-kicker{display:flex;align-items:center;flex-wrap:wrap;gap:.3em .5em;margin:0 0 .5em}.watch-count{margin-inline-start:auto;color:var(--watch-muted);white-space:nowrap;font-variant-numeric:tabular-nums}.watch-title{font-size:clamp(1.85rem,5.2vw,4.75rem);line-height:.94;letter-spacing:-.032em;margin:0;overflow-wrap:anywhere}.watch-byline{font-size:.75rem;line-height:1.48;margin:.63em 0 0;color:var(--watch-muted)}
.watch-nav{min-width:0;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:7px;border-block:1px solid var(--watch-line);padding:9px 0}.watch-nav div{display:grid;gap:3px;min-width:0}.watch-nav strong{color:var(--watch-ink);font:620 .74rem/1.23 var(--sans);overflow-wrap:anywhere}.watch-nav button{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--watch-line);border-radius:50%;background:#1c100b;color:var(--watch-ink);cursor:pointer}.watch-nav button:disabled{opacity:.35;cursor:default}.watch-nav button:hover:not(:disabled){border-color:var(--watch-hot)}.watch-nav svg,.reels-mode svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;flex:none}
.watch-tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}.select-clip{display:grid;gap:.28em;min-width:0}.select-clip select{width:100%;min-height:44px;border-radius:9px}.reels-mode{display:flex;gap:5px;align-items:center;justify-content:center;min-height:44px;border-radius:9px;background:#1e110b;border:1px solid var(--watch-line);color:#ffe6d7;cursor:pointer;padding:.32em .6em;font:650 .65rem/1.12 var(--sans);text-align:center;overflow-wrap:anywhere}
.watch-links{display:flex;align-items:center;flex-wrap:wrap;gap:3px 15px;min-width:0}.watch-links a{display:inline-flex;align-items:center;min-height:44px;color:var(--watch-muted);font-size:.67rem;text-decoration:underline;text-decoration-color:#8c695b;text-underline-offset:.24em;max-width:100%;overflow-wrap:anywhere}.watch-links a:hover{color:#fff2e9}
.watch-shell :is(button,a,video,select):focus-visible{outline:2px solid #ffae90;outline-offset:3px}
.watch-shell :is(button,a,video,select){scroll-margin-block:76px max(106px,var(--dock-h,0px))}
@media(min-width:820px){main.watch-page{padding-top:100px}.watch-mast{margin-bottom:15px}.watch-layout{grid-template-columns:minmax(0,1.8fr) minmax(0,1fr)}.screen{--stage-h:clamp(308px,69svh,690px)}}
@media(max-width:480px){.screen{--stage-h:clamp(244px,42svh,390px)}.mast-label{display:none}.watch-mast .collection .micro{position:absolute;width:1px;height:1px;clip-path:inset(50%);white-space:nowrap;overflow:hidden}.watch-title{font-size:clamp(1.5rem,7.5vw,2.15rem)}.watch-side{gap:10px}.watch-byline{margin-top:.28em}.watch-nav{padding-block:6px}}
@media(max-height:500px){.screen{--stage-h:clamp(188px,59svh,315px)}}
.browse{margin:clamp(20px,3.4vw,44px) 0 0;padding-top:clamp(14px,2vw,24px);border-top:1px solid var(--watch-line);display:grid;gap:clamp(10px,1.6vw,16px);min-width:0}
.browse-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;min-width:0}
.browse-head h2{margin:0;font-size:clamp(1.15rem,2.4vw,1.7rem);line-height:1}
.browse-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px;margin:0;padding:0;list-style:none}
.browse-col{display:grid;gap:3px;width:100%;min-height:74px;padding:11px 13px;border:1px solid var(--watch-line);border-radius:12px;background:#130d0a;color:var(--watch-ink);text-align:left;cursor:pointer;font:inherit}
.browse-col:hover{border-color:#7d4c38}
.browse-col.on{border-color:var(--watch-hot);background:#1d1109}
.browse-col strong{font-size:.86rem;line-height:1.18;overflow-wrap:anywhere}
.browse-n{font:600 .62rem/1 var(--sans);color:var(--watch-muted);letter-spacing:.04em}
.browse-cats{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.browse-cats button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:.3em .7em;border:1px solid var(--watch-line);border-radius:999px;background:#130d0a;color:var(--watch-ink);font:620 .66rem/1.15 var(--sans);cursor:pointer}
.browse-cats button span{color:var(--watch-muted);font-variant-numeric:tabular-nums}
.browse-cats button.on{border-color:var(--watch-hot);background:#1d1109}
.browse-list{display:grid;gap:5px;margin:0;padding:0;list-style:none;max-height:min(52svh,430px);overflow:auto;overscroll-behavior:contain}
.browse-list button{display:grid;gap:2px;width:100%;padding:9px 11px;border:1px solid #2a1a14;border-radius:10px;background:#0d0806;color:var(--watch-ink);text-align:left;cursor:pointer;font:inherit}
.browse-list button:hover{border-color:#7d4c38}
.browse-list button.on{border-color:var(--watch-hot);background:#1a0f09}
.browse-list-t{font-size:.78rem;line-height:1.2;font-weight:600;overflow-wrap:anywhere}
.browse-list-p{font-size:.66rem;line-height:1.3;color:var(--watch-muted);overflow-wrap:anywhere}
.browse-list-c{font-size:.52rem}
.browse-note{margin:0;font-size:.72rem;color:var(--watch-muted)}
@media(max-width:480px){.browse-cols{grid-template-columns:minmax(0,1fr)}.browse-col{min-height:64px}.browse-list{max-height:none}}
@media(max-height:500px) and (min-width:560px) and (max-width:819px){main.watch-page{padding-top:72px}.watch-layout{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px}.watch-title{font-size:clamp(1.32rem,4.3vw,2.25rem)}.watch-side{justify-content:start}.screen{--stage-h:clamp(175px,56svh,295px)}.mast-label{display:none}}
</style>

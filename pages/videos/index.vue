<template>
  <main class="videos-index">
    <VideosUniverse />
    <PageHead :kicker="kicker" :title="t('Vídeos')" :lede="locale === 'en' ? 'Choose an event to watch, download available files and see the details on this page.' : 'Escolha um evento para assistir, baixar os arquivos disponíveis e abrir as informações na mesma tela.'" />

    <p v-if="events.length" class="step-label mono">01 · {{ t('Eventos') }}</p>
    <nav class="ev-switch" :aria-label="locale === 'en' ? 'Events and documentaries' : 'Eventos e documentários'">
      <button
        v-for="ev in events"
        :key="ev.id"
        type="button"
        class="ev-btn"
        :class="{ on: selEvent === ev.id }"
        :aria-pressed="selEvent === ev.id"
        @click="chooseEvent(ev.id)"
      >
        <span class="ev-label">{{ ev.label }}</span>
        <span class="ev-meta mono">{{ [fmtDate(ev.date), reelCount(ev.reels.length)].filter(Boolean).join(' · ') }}</span>
      </button>
      <button
        type="button"
        class="ev-btn ev-documentary"
        :class="{ on: isPrata }"
        :aria-pressed="isPrata"
        @click="chooseEvent(PRATA_ID)"
      >
        <span class="ev-label">Prata Ativa</span>
        <span class="ev-meta mono">{{ locale === 'en' ? 'Documentary · 2024' : 'Documentário · 2024' }}</span>
      </button>
    </nav>

    <section v-if="!isPrata && current.id" class="event-panel" :aria-labelledby="'event-title-' + current.id">
      <div>
        <p class="step-label mono">02 · {{ locale === 'en' ? 'Watch, download and sources' : 'Assistir, baixar e fontes' }}</p>
        <h2 :id="'event-title-' + current.id" class="event-heading">{{ current.label }}</h2>
        <p v-if="current.description" class="event-description">{{ current.description }}</p>
        <p class="event-meta mono">{{ [fmtDate(current.date), reelCount(current.reels.length)].filter(Boolean).join(' · ') }}</p>
      </div>
      <div class="event-actions">
        <button v-if="isChamber" type="button" class="btn line" :disabled="!current.reels.some(v => v.ok)" @click="openCurrentReels">
          {{ locale === 'en' ? 'Play all · Reels mode' : 'Assistir tudo · Modo reels' }}
        </button>
        <NuxtLink v-if="isChamber" class="btn line" to="/videos/10.12/">{{ locale === 'en' ? 'Open the dedicated session page' : 'Abrir a página dedicada da sessão' }}</NuxtLink>
        <NuxtLink v-if="isAlmg" class="btn line" to="/videos/almg/">{{ locale === 'en' ? 'Open downloads and sources' : 'Abrir downloads e fontes' }}</NuxtLink>
        <a v-if="isAlmg" class="btn line" href="https://www.youtube.com/watch?v=Ae3-z0W7oKM" target="_blank" rel="noopener noreferrer">{{ locale === 'en' ? 'Watch the official recording' : 'Assistir à gravação oficial' }}</a>
        <a v-if="isAlmg" class="btn line" href="https://www.almg.gov.br/participe/painel/19493" target="_blank" rel="noopener noreferrer">{{ locale === 'en' ? 'Open the official agenda' : 'Abrir a pauta oficial' }}</a>
      </div>
      <p v-if="isAlmg && !almgAvailable" class="availability-note" role="status">{{ locale === 'en' ? 'The 27 MP4 cuts are temporarily unavailable. Watch and download actions stay off until the files pass a new verification.' : 'Os 27 cortes em MP4 estão temporariamente indisponíveis. As ações de assistir e baixar ficam desligadas até uma nova verificação dos arquivos.' }}</p>
    </section>

    <SessionGallery v-if="isChamber" initial-all :manifest="data" :status="status" @retry="refresh()" />

    <section v-else-if="isAlmg" class="unavailable-list" aria-labelledby="almg-inline-title">
      <h2 id="almg-inline-title" class="event-heading">{{ locale === 'en' ? 'Identified cuts' : 'Cortes identificados' }}</h2>
      <ol>
        <li v-for="(v, i) in current.reels" :key="v.id">
          <span class="cut-index mono">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="cut-main"><strong>{{ v.title || v.speaker }}</strong><small>{{ v.speaker }}</small></span>
          <div v-if="almgAvailable" class="event-actions">
            <button type="button" class="btn line" @click="openFeed(v.id)">{{ locale === 'en' ? 'Watch' : 'Assistir' }}</button>
            <a class="btn line" :href="v.download" target="_blank" rel="noopener noreferrer">{{ locale === 'en' ? 'Download MP4' : 'Baixar MP4' }}</a>
          </div>
          <span v-else class="badge warn">{{ locale === 'en' ? 'File unavailable' : 'Arquivo indisponível' }}</span>
        </li>
      </ol>
    </section>

    <section v-else-if="isPrata" class="event-panel prata-panel" aria-labelledby="prata-panel-title">
      <div>
        <p class="step-label mono">02 · {{ locale === 'en' ? 'Documentary' : 'Documentário' }}</p>
        <h2 id="prata-panel-title" class="event-heading">{{ prataDoc.title }}</h2>
        <p class="event-description">{{ locale === 'en' ? 'Water, radioactivity and disputes over territory on the alkaline plateau.' : 'Água, radioatividade e as disputas pelo território no Planalto Alcalino.' }}</p>
      </div>
      <div class="event-actions">
        <a class="btn line" :href="prataDoc.source" target="_blank" rel="noopener noreferrer">{{ locale === 'en' ? 'Watch the official film' : 'Assistir ao filme oficial' }}</a>
        <NuxtLink class="btn line" to="/biblioteca/documentarios/prata-ativa/">{{ locale === 'en' ? 'Open the public record' : 'Abrir a ficha pública' }}</NuxtLink>
        <NuxtLink class="btn line" :to="prataDoc.statements">{{ locale === 'en' ? 'Statements with timestamps' : 'Falas com minuto e fonte' }}</NuxtLink>
        <NuxtLink class="btn line" to="/videos/prata-ativa/">{{ locale === 'en' ? 'Downloads and availability' : 'Downloads e disponibilidade' }}</NuxtLink>
      </div>
      <PrataCuts listing />
      <p v-if="!prataPublication" class="availability-note" role="status">{{ locale === 'en' ? 'Cuts and downloadable files are not published yet.' : 'Os cortes e arquivos para download ainda não estão publicados.' }}</p>
    </section>

    <template v-if="showPeopleDirectory">
    <div v-if="people.length" class="split">
      <aside ref="peopleDirectory" class="dir" aria-labelledby="reel-people-title">
        <p v-if="current.description" class="event-description">{{ current.description }}</p>
        <p class="step-label mono">02 · {{ t('Pessoas') }}</p>
        <h2 id="reel-people-title" class="dir-heading">{{ t('Quem você quer assistir?') }}</h2>
        <ul id="reel-people-grid" class="dir-list">
          <li v-for="person in visiblePeople" :key="person.id">
            <button type="button" class="dir-btn" :class="{ on: selectedPerson?.id === person.id }" :aria-pressed="selectedPerson?.id === person.id" @click="choosePerson(person.id)">
              <span class="dir-emblem" aria-hidden="true">
                <span class="dir-initials">{{ initialsFor(person.name) }}</span>
              </span>
              <span class="dir-text">
                <span class="dir-name">{{ person.name }}</span>
                <span class="dir-count mono">{{ reelCount(person.reels.length) }}</span>
              </span>
            </button>
          </li>
        </ul>
        <button v-if="people.length > PEOPLE_PREVIEW" ref="peopleToggle" type="button" class="dir-toggle" :aria-expanded="peopleExpanded" aria-controls="reel-people-grid" @click="togglePeople">
          {{ peopleExpanded ? (locale === 'en' ? 'Show fewer people' : 'Mostrar menos pessoas') : (locale === 'en' ? `See all ${people.length} people` : `Ver todas as ${people.length} pessoas`) }}
          <span aria-hidden="true">{{ peopleExpanded ? '−' : '+' }}</span>
        </button>
      </aside>

      <section v-if="selectedPerson" ref="watchPanel" class="watch" :aria-label="t('Grade de vídeos do evento')">

        <div class="clips-head">
          <div>
            <p class="step-label mono">03 · {{ reelCount(selectedPerson.reels.length) }}</p>
            <h2 ref="watchHeading" tabindex="-1" class="watch-heading">{{ selectedPerson.name }}</h2>
          </div>
          <button type="button" class="btn line reels-open" aria-haspopup="dialog" @click="openReels">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3" /><path d="M10.5 9.5v5l4-2.5-4-2.5Z" fill="currentColor" stroke="none" /></svg>
            {{ locale === 'en' ? 'Play all · Reels mode' : 'Assistir tudo · Modo reels' }}
          </button>
        </div>
        <button type="button" class="dir-back" @click="returnToPeople">↑ {{ locale === 'en' ? 'Choose another person' : 'Escolher outra pessoa' }}</button>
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
    <p v-else class="mono muted stage-empty">{{ t('Os cortes estão saindo da edição um a um: cada vídeo aprovado entra nesta grade automaticamente.') }}</p>
    </template>
    <ReelsFeed v-if="reelsOpen && feedReels.length" :key="feedStartId" :reels="feedReels" :start-id="feedStartId" :event-label="current.label" :event-date="fmtDate(current.date) || current.date" :api="isAlmg ? almgReelsApi : reelsApi" @close="closeFeed" />
  </main>
</template>

<script setup lang="ts">
import { chamberDownloadUrl, chamberSaveSource } from '~/utils/reelDownload.mjs'
import { ALMG_ID, almgReady, almgCutLabel } from '~/utils/almgPublication.mjs'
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
const prataDoc = PRATA_DOCUMENTARY
const prataPublication = useRuntimeConfig().public.prataPublication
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
  return raw.filter(e => e.id !== 'prata-ativa-2024').map((e, ei) => {
    const id = e.id || `ev-${ei}`
    const ready = raw.filter(event => event.id === ALMG_ID).length === 1 && almgReady(e, almgRevision)
    const reels = (e.reels || []).map((r, i) => mapReel(r, i, id, ready))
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
watch(events, (list) => { if (selEvent.value !== PRATA_ID && list.length && !list.some((e) => e.id === selEvent.value)) selEvent.value = list[0].id }, { immediate: true })
const current = computed<EventVM>(() => events.value.find((e) => e.id === selEvent.value) || events.value[0] || { id: '', label: '', description: '', date: '', reels: [] })
const isPrata = computed(() => selEvent.value === PRATA_ID)
const isChamber = computed(() => !isPrata.value && current.value.id === CHAMBER_ID)
const isAlmg = computed(() => !isPrata.value && current.value.id === ALMG_ID)
const almgAvailable = computed(() => isAlmg.value && current.value.reels.length === 27 && current.value.reels.every(v => v.ok))
const showPeopleDirectory = computed(() => !isPrata.value && !isChamber.value && !isAlmg.value)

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
  if (!current.value.reels.some(v => v.ok)) return
  if (route.value.query.reel === startId) {
    feedReels.value = current.value.reels.filter(v => v.ok)
    feedStartId.value = startId
    reelsOpen.value = true
    return
  }
  feedPushed.value = true
  router.push({ query: { ...route.value.query, reel: startId } })
}
const openReels = () => openFeed(activeReel.value?.id || '')
const openCurrentReels = () => openFeed(current.value.reels.find(v => v.ok)?.id || '')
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
  personId.value = reel.personId
  if (!reel.ok) { reelsOpen.value = false; feedReels.value = []; return }
  feedReels.value = ev.reels.filter(x => x.ok)
  feedStartId.value = id
  reelsOpen.value = true
}, { immediate: true })
const PEOPLE_PREVIEW = 4
const peopleExpanded = ref(false)
const visiblePeople = computed(() => {
  if (peopleExpanded.value) return people.value
  const first = people.value.slice(0, PEOPLE_PREVIEW)
  const selected = selectedPerson.value
  return selected && !first.includes(selected) ? [...first.slice(0, -1), selected] : first
})
const initialsFor = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(word => [...word][0] || '').join('').toUpperCase()
const watchPanel = ref<HTMLElement | null>(null)
const watchHeading = ref<HTMLElement | null>(null)
const peopleDirectory = ref<HTMLElement | null>(null)
const peopleToggle = ref<HTMLButtonElement | null>(null)
const togglePeople = async () => {
  const previous = new Set(visiblePeople.value.map(person => person.id))
  peopleExpanded.value = !peopleExpanded.value
  await nextTick()
  if (peopleExpanded.value) {
    const index = people.value.findIndex(person => !previous.has(person.id))
    peopleDirectory.value?.querySelectorAll<HTMLButtonElement>('.dir-btn')[index]?.focus()
  } else peopleToggle.value?.focus()
}
const choosePerson = async (id: string) => {
  personId.value = id
  activeId.value = ''
  await nextTick()
  if (import.meta.client && window.matchMedia('(max-width: 1080px)').matches) {
    watchPanel.value?.scrollIntoView({ block: 'start' })
    watchHeading.value?.focus({ preventScroll: true })
  }
}
const returnToPeople = () => {
  const selected = peopleDirectory.value?.querySelector<HTMLButtonElement>('.dir-btn[aria-pressed="true"]')
  selected?.scrollIntoView({ block: 'center' })
  selected?.focus({ preventScroll: true })
}
const watchReel = (v: ReelVM) => {
  if (!v.ok) return
  activeId.value = v.id
  openFeed(v.id)
}
// Switching events clears the explicit pick; the computed fallback selects
// the new event's first person on its own.
watch(selEvent, () => { personId.value = ''; activeId.value = ''; peopleExpanded.value = false; reelsOpen.value = false }, { flush: 'sync' })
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
// The old per-ID posters are not tied to the new ALMG media revisions.
const almgReelsApi = { ...reelsApi, poster: undefined }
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
.ev-documentary { text-decoration: none }
.ev-btn:hover { border-color: #FDAA59; transform: translateY(-2px) }
.ev-btn.on { border-color: #FDAA59; box-shadow: 0 0 0 1px rgba(253, 170, 89, .35), 0 10px 34px rgba(253, 170, 89, .16); background: linear-gradient(160deg, rgba(253, 170, 89, .16), rgba(13, 16, 32, .7)) }
.ev-label { font-size: 1.05rem; letter-spacing: .01em; color: #fff4e2 }
.ev-meta { color: rgba(243, 238, 231, .78); font-size: .75rem; letter-spacing: .08em; text-transform: uppercase }
.ev-btn.on .ev-meta { color: #ffd9a8 }

.step-label { color: #ffd9a8; font-size: .77rem; letter-spacing: .12em; margin: 0 0 .65rem }
.event-description { color: #eee8df; max-width: 60ch; margin: 0 0 1.5rem }
.event-panel { display:grid; gap:1rem; border:1px solid rgba(253,170,89,.34); border-radius:calc(var(--r) / 1.3); background:linear-gradient(160deg,rgba(13,16,32,.78),rgba(4,6,14,.68)); backdrop-filter:blur(14px) saturate(1.35); -webkit-backdrop-filter:blur(14px) saturate(1.35); padding:clamp(1rem,2.6vw,1.6rem); margin:0 0 1.25rem }
.event-heading { margin:0; color:#fff4e2; font:400 clamp(1.8rem,4vw,3.4rem)/1 var(--serif); overflow-wrap:anywhere }
.event-meta { margin:.65rem 0 0; color:#ffd9a8; font-size:.75rem; letter-spacing:.1em; text-transform:uppercase }
.event-actions { display:flex; flex-wrap:wrap; gap:.65rem }
.event-actions .btn { min-height:44px; color:#fff4e2; border-color:rgba(253,170,89,.56); background:#120e0b; text-decoration:none }
.event-actions .btn:hover { background:#ffc381; color:#211207; border-color:#ffc381 }
.event-actions .btn[disabled] { opacity:.45; pointer-events:none }
.availability-note { margin:0; max-width:72ch; border:1px solid rgba(253,170,89,.32); border-radius:.8rem; padding:.75rem .9rem; color:#ffe0b8; background:rgba(253,170,89,.09) }
.prata-panel { margin-bottom:clamp(2rem,5vw,4rem) }
.unavailable-list { margin:0 0 clamp(2rem,5vw,4rem) }
.unavailable-list ol { list-style:none; margin:1rem 0 0; padding:0; display:grid; gap:.55rem }
.unavailable-list li { display:grid; grid-template-columns:3rem minmax(0,1fr) auto; align-items:center; gap:.75rem; border:1px solid rgba(243,238,231,.18); border-radius:.75rem; background:rgba(13,16,32,.62); padding:.75rem .85rem }
.cut-index { color:#ffd9a8; letter-spacing:.1em }
.cut-main { display:grid; min-width:0 }
.cut-main strong, .cut-main small { overflow-wrap:anywhere }
.cut-main small { color:rgba(243,238,231,.68); margin-top:.18rem }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0 }

/* Half-page split: people and entities on the left, player on the right. */
.split { display: grid; grid-template-columns: minmax(17rem, .85fr) minmax(0, 1.15fr); gap: clamp(1rem, 2.4vw, 1.6rem); align-items: start; margin-bottom: clamp(2rem, 5vw, 4rem) }

/* People use the same thumbnail grid on touch and desktop. */
.dir { position:sticky; top:5.25rem; max-height:calc(100dvh - 6.5rem); overflow:auto; scrollbar-width:thin; padding:0 .35rem .35rem; min-width:0; scroll-margin-top:6rem; }
.dir-heading, .watch-heading { margin:0 0 .8rem; color:#fff4e2; font:400 clamp(1.5rem,3vw,2.2rem)/1.05 var(--serif); overflow-wrap:anywhere; }
.dir-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.75rem; padding:0; margin:0; list-style:none; }
.dir-btn { position:relative; display:grid; grid-template-rows:auto 1fr; min-width:0; width:100%; height:100%; padding:0; color:#fff8ee; text-align:left; font:inherit; cursor:pointer; border:1px solid #70523a; background:#100e0c; box-shadow:3px 3px #0009; transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease; }
.dir-btn::after { content:''; position:absolute; top:4px; right:4px; width:10px; height:10px; border-top:2px solid #ffd096; border-right:2px solid #ffd096; pointer-events:none; }
.dir-btn.on { border-color:#fdaa59; box-shadow:0 0 0 1px #fdaa59,3px 3px #6e3b1e; }
.dir-btn.on .dir-text { background:#2a1a11; }
.dir-btn:focus-visible, .dir-toggle:focus-visible, .dir-back:focus-visible { outline:2px solid #ffce94; outline-offset:3px; }
.dir-emblem { position:relative; display:grid; place-items:center; min-width:0; width:100%; min-height:44px; aspect-ratio:2.4 / 1; overflow:hidden; background:radial-gradient(#805129 1px,transparent 1px) 0 0 / 9px 9px,linear-gradient(145deg,#231711,#0e0b09); border-bottom:1px solid #70523a; }
.dir-initials { display:grid; place-items:center; min-width:2.5rem; min-height:1.8rem; padding:.22rem .35rem; font:750 clamp(.95rem,2vw,1.2rem)/1 ui-monospace,monospace; letter-spacing:.07em; color:#ffe2bc; background:#21140c; border:1px solid #ad7648; box-shadow:3px 3px #0009; }
.dir-btn.on .dir-initials { color:#251309; background:#ffc381; border-color:#ffc381; }
.dir-text { display:flex; flex-direction:column; justify-content:space-between; gap:.28rem; min-width:0; padding:.5rem .65rem .6rem; }
.dir-name { color:#fff4e2; font-size:.95rem; line-height:1.2; font-weight:700; overflow-wrap:anywhere; }
.dir-count { color:#ffdaa9; font-size:.75rem; line-height:1.15; }
.dir-toggle, .dir-back { display:inline-flex; align-items:center; gap:.65rem; min-height:44px; margin-top:.8rem; padding:.45rem .75rem; color:#ffdaa9; background:#120e0b; border:1px solid #70523a; text-align:left; font:inherit; font-size:.83rem; cursor:pointer; }
.dir-toggle span { color:#fdaa59; font-weight:700; }
.dir-back { display:none; margin:0 0 .85rem; }
@media (hover:hover) and (pointer:fine) { .dir-btn:hover { transform:translateY(-2px); border-color:#ffb874; box-shadow:3px 5px #754123; } .dir-toggle:hover,.dir-back:hover { border-color:#ffb874; } }
@media (prefers-reduced-motion:reduce) { .dir-btn { transition:none; } .dir-btn:hover { transform:none; } }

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
  .dir-list { grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr)); }
  .dir-back { display:inline-flex; }
  .clips { grid-template-columns: repeat(2, 1fr); gap: .75rem }
}
@media (max-width: 600px) {
  .dir-list { grid-template-columns:repeat(2,minmax(0,1fr)); gap:.6rem; }
  .dir-text { padding:.45rem .5rem .55rem; }
}
@media (max-width:340px) { .dir-text { padding-inline:.32rem; } .dir-name { font-size:.84rem; } }
@media (max-width: 720px) {
  .unavailable-list li { grid-template-columns:2.2rem minmax(0,1fr); align-items:start }
  .unavailable-list .badge { grid-column:2; width:max-content; max-width:100% }
  .clips { grid-template-columns: repeat(2, 1fr) }
  .clip-title { font-size: 1rem }
  .clip { scroll-margin-bottom: calc(var(--dock-h, 0px) + 1rem) }
  .watch { padding-bottom: var(--dock-h, 0px) }
}
/* Keep the nearby controls readable over the animated sky and clear of the dock. */
.reels-open.btn.line { align-self:flex-start; margin:0 0 .8rem; position:relative; z-index:4; background:#120e0b; color:#fff4e2; border-color:#bc8657; }
.reels-open.btn.line:hover { background:#ffc381; color:#211207; border-color:#ffc381; }
.reels-open:focus-visible { outline:2px solid #ffce94; outline-offset:3px; }
.reels-open svg { flex:none; }
@media (max-width:800px) {
  :global(html:has(.videos-index)) { --videos-controls-clearance:calc(max(var(--dock-h,0px),env(safe-area-inset-bottom,0px)) + 76px); scroll-padding-bottom:var(--videos-controls-clearance); }
  .watch { padding-bottom:var(--videos-controls-clearance); }
  .dir-list li, .dir-toggle, .clip-hit { scroll-margin-bottom:.35rem; }
}
.clips-head { display:flex; align-items:baseline; justify-content:space-between; gap:1rem; flex-wrap:wrap }
</style>

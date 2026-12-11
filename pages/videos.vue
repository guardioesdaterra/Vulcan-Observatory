<template>
  <main>
    <VideosUniverse />
    <PageHead :kicker="t('Sessão da Câmara · 10 de dezembro de 2026')" :title="t('Vídeos')" :lede="t('As falas da sessão, um vídeo por speaker. Escolha o evento, abra um cartão para assistir ou baixe o arquivo: entradas novas entram na grade assim que a edição finaliza.')" />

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
        <span class="ev-meta mono">{{ fmtDate(ev.date) }} · {{ ev.ready }}/{{ ev.reels.length }}</span>
      </button>
    </nav>

    <section class="stage" :aria-label="t('Grade de vídeos do evento')">
      <ul v-if="current.reels.length" class="bento">
        <li
          v-for="(v, i) in current.reels"
          :key="v.id"
          class="tile"
          :class="[spanClass(v, i), { pending: !v.ok }]"
        >
          <button type="button" class="tile-hit" :disabled="!v.ok" :aria-label="v.ok ? t('Assistir') + ': ' + v.speaker : v.speaker + ' — ' + t('Em finalização')" @click="open(v)">
            <span class="tile-idx mono">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="tile-body">
              <span class="tile-speaker serif">{{ v.speaker }}</span>
              <span class="tile-title">{{ v.title }}</span>
            </span>
            <span class="tile-foot mono">
              <span v-if="v.duration" class="tile-dur">{{ v.duration }}</span>
              <span v-if="v.versions.length > 1" class="tile-vers">{{ v.versions.length }} {{ t('versões') }}</span>
              <span class="badge" :class="v.ok ? 'ok' : 'warn'">{{ v.ok ? t('Disponível') : t('Em finalização') }}</span>
            </span>
            <svg v-if="v.ok" class="tile-play" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" /></svg>
          </button>
        </li>
      </ul>
      <p v-else class="mono muted stage-empty">{{ t('Os cortes estão saindo da edição um a um: cada vídeo aprovado entra nesta grade automaticamente.') }}</p>

      <p v-if="data.updated_at || data.generated_at" class="mono muted stage-note">{{ t('Atualizado em') }} {{ fmt(data.updated_at || data.generated_at) }}</p>
    </section>

    <Teleport to="body">
      <div v-if="opened" class="veil" role="dialog" aria-modal="true" :aria-label="opened.speaker" @click.self="close">
        <div class="panel">
          <div class="panel-head">
            <div class="panel-id">
              <span class="panel-speaker serif">{{ opened.speaker }}</span>
              <span class="panel-title muted">{{ opened.title }}</span>
            </div>
            <button type="button" class="panel-close" :aria-label="t('Fechar')" @click="close">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div v-if="opened.versions.length > 1" class="ver-switch" role="group" :aria-label="t('Versões do vídeo')">
            <button
              v-for="ver in opened.versions"
              :key="ver.key"
              type="button"
              class="ver-btn mono"
              :class="{ on: currentVer(opened) === ver.key }"
              :aria-pressed="currentVer(opened) === ver.key"
              @click="verSel[opened.id] = ver.key"
            >{{ ver.label || t('Versão') + ' ' + ver.key }}</button>
          </div>
          <VideoPlayer :key="opened.id + ':' + activeUrl(opened)" :src="activeUrl(opened)" :label="opened.speaker + ' — ' + opened.title" />
          <div class="panel-meta">
            <span class="mono muted">{{ opened.file }}</span>
            <a class="btn lava" :href="opened.url" :download="opened.file">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" /></svg>
              {{ t('Baixar vídeo') }}
            </a>
            <a v-if="opened.instagram" class="btn line panel-ig" :href="opened.instagram" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" /></svg>
              {{ t('Ver no Instagram') }}
            </a>
          </div>
          <div v-if="opened.caption" class="panel-caption">
            <p class="caption-text">{{ opened.caption }}</p>
            <button type="button" class="btn line caption-copy" @click="copyCaption(opened)">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
              {{ copiedId === opened.id ? t('Legenda copiada!') : t('Copiar legenda') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </main>
</template>

<script setup lang="ts">
// The grid reads the public reels manifest served by the Worker (written as the
// editors finalize each cut). No local manifest: new videos appear on their own.
// Reels are grouped per event; today's manifest carries a single session, and a
// future events[] shape drops in without changes to the grid.
type ReelVersion = { key?: string; file?: string; label?: string; v?: number | string; uploaded_at?: string }
type Reel = {
  id?: string; speaker?: string; name?: string; title?: string; label?: string
  file?: string; url?: string; src?: string; mp4?: string
  duration?: number | string; duration_s?: number; status?: string
  caption?: string; posted?: boolean; instagram_url?: string
  versions?: ReelVersion[]; active_version?: string
}
type ReelEvent = { id?: string; label?: string; name?: string; title?: string; date?: string; reels?: Reel[] }
type Manifest = { session?: string; date?: string; updated_at?: string; generated_at?: string; reels?: Reel[]; events?: ReelEvent[] }

type ReelVM = {
  id: string; speaker: string; title: string; url: string; file: string
  duration: string; caption: string; instagram: string; ok: boolean
  versions: { key: string; label: string; url: string }[]; activeVersion: string
}
type EventVM = { id: string; label: string; date: string; reels: ReelVM[]; ready: number }

const { t } = useLocale()
const MANIFEST_URL = 'https://vulcan-preview.earthguardians-host.workers.dev/api/reels/manifest'
const VIDEOS_BASE = 'https://vulcan-preview.earthguardians-host.workers.dev/videos/reels/'
const { data, refresh } = await useFetch<Manifest>(MANIFEST_URL, { server: false, default: () => ({ reels: [] }), getCachedData: () => undefined })

// New reels land on their own: refetch every 60s and when the tab regains focus.
onMounted(() => {
  const iv = setInterval(() => refresh(), 60_000)
  const onVis = () => { if (document.visibilityState === 'visible') refresh() }
  document.addEventListener('visibilitychange', onVis)
  onBeforeUnmount(() => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis) })
})

const fmtDur = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const mapReel = (r: Reel, i: number): ReelVM => {
  const url = r.url || r.src || r.mp4 || (r.file ? VIDEOS_BASE + r.file.replace(/^\/+/, '') : '')
  const ok = !!url && (r.status === undefined || ['ok', 'ready', 'final', 'done', 'published', 'live'].includes(String(r.status).toLowerCase()))
  return {
    id: r.id || `reel-${i}`,
    speaker: r.speaker || r.name || 'Speaker',
    title: r.title || r.label || '',
    url,
    file: url.split('/').pop() || '',
    duration: typeof r.duration === 'number' ? fmtDur(r.duration) : (r.duration || (r.duration_s ? fmtDur(r.duration_s) : '')),
    caption: (r.caption || '').trim(),
    versions: (r.versions || []).map((x, xi) => ({
      key: x.key || String.fromCharCode(65 + xi),
      label: x.label || '',
      url: x.file ? VIDEOS_BASE + x.file.replace(/^\/+/, '') + (x.v !== undefined && x.v !== '' ? '?v=' + x.v : '') : '',
    })).filter((x) => x.url),
    activeVersion: r.active_version || r.versions?.[0]?.key || 'A',
    instagram: (() => {
      if (!r.posted || !r.instagram_url) return ''
      try {
        const u = new URL(r.instagram_url)
        return u.protocol === 'https:' && (u.hostname === 'instagram.com' || u.hostname.endsWith('.instagram.com')) ? u.href : ''
      } catch { return '' }
    })(),
    ok,
  }
}

const dateOf = (s?: string) => (s || '').match(/(\d{4}-\d{2}-\d{2})/)?.[1] || ''
const events = computed<EventVM[]>(() => {
  const m = data.value
  const raw: ReelEvent[] = Array.isArray(m.events) && m.events.length
    ? m.events
    : [{ id: m.session || 'evento', date: m.date, reels: m.reels }]
  return raw.map((e, ei) => {
    const reels = (e.reels || []).map(mapReel)
    return {
      id: e.id || `ev-${ei}`,
      label: e.label || e.name || e.title || t('Sessão da Câmara'),
      date: e.date || dateOf(e.id) || dateOf(m.session) || '2026-12-10',
      reels,
      ready: reels.filter((r) => r.ok).length,
    }
  })
})
const selEvent = ref('')
watch(events, (list) => { if (list.length && !list.some((e) => e.id === selEvent.value)) selEvent.value = list[0].id }, { immediate: true })
const current = computed<EventVM>(() => events.value.find((e) => e.id === selEvent.value) || events.value[0] || { id: '', label: '', date: '', reels: [], ready: 0 })

// Bento spans, fully automatic: the first ready reel is featured (2x2), reels
// with multiple versions go wide (2x1), everything else is a unit tile.
const spanClass = (v: ReelVM, i: number) => {
  if (!v.ok) return ''
  const firstReady = current.value.reels.findIndex((r) => r.ok)
  if (i === firstReady) return 'tile-feat'
  if (v.versions.length > 1) return 'tile-wide'
  return ''
}

// Overlay player.
const openId = ref('')
const opened = computed<ReelVM | null>(() => current.value.reels.find((v) => v.id === openId.value && v.ok) || null)
const open = (v: ReelVM) => { if (v.ok) openId.value = v.id }
const close = () => { openId.value = '' }
watch(openId, (id) => {
  if (!import.meta.client) return
  document.body.style.overflow = id ? 'hidden' : ''
})
onMounted(() => {
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
  document.addEventListener('keydown', onKey)
  onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
})
// Switching events closes any open reel from the previous event.
watch(selEvent, () => close())

// Copy the Instagram caption with one tap; transient "copied" feedback.
const copiedId = ref('')
let copiedTimer: ReturnType<typeof setTimeout> | undefined
const copyCaption = async (v: { id: string; caption: string }) => {
  try {
    await navigator.clipboard.writeText(v.caption)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = v.caption
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copiedId.value = v.id
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => { copiedId.value = '' }, 2500)
}

// A/B versions: default is the manifest's active_version; switching only swaps
// the player src (versions[X].file?v=versions[X].v). Selector shows only when
// more than one version exists.
const verSel = ref<Record<string, string>>({})
const currentVer = (v: { id: string; activeVersion: string }) => verSel.value[v.id] || v.activeVersion
const activeUrl = (v: ReelVM) => {
  if (v.versions.length > 1) {
    const sel = v.versions.find((x) => x.key === currentVer(v))
    if (sel) return sel.url
  }
  return v.url
}

const fmt = (d?: string) => d ? new Date(d).toLocaleDateString('pt-BR') : t('sem data')
const fmtDate = (d?: string) => d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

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
.ev-meta { color: var(--mut); font-size: .75rem; letter-spacing: .08em; text-transform: uppercase }
.ev-btn.on .ev-meta { color: #ffd9a8 }

/* Bento grid */
.stage { margin-bottom: clamp(2rem, 5vw, 4rem) }
.bento { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 10.5rem; grid-auto-flow: dense; gap: 1rem }
.tile { position: relative; border-radius: calc(var(--r) / 1.5); overflow: hidden }
.tile-feat { grid-column: span 2; grid-row: span 2 }
.tile-wide { grid-column: span 2 }
.tile-hit { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; gap: .6rem; width: 100%; padding: 1.15rem 1.25rem; text-align: left; color: inherit; font: inherit; cursor: pointer; border: 1px solid rgba(253, 170, 89, .3); border-radius: inherit; background: linear-gradient(160deg, rgba(13, 16, 32, .8), rgba(4, 6, 14, .68)); backdrop-filter: blur(16px) saturate(1.5); -webkit-backdrop-filter: blur(16px) saturate(1.5); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .07); transition: transform .45s cubic-bezier(.2, .9, .25, 1.2), border-color .3s, box-shadow .3s }
.tile-hit::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, transparent 30%, rgba(253, 170, 89, .14) 48%, rgba(253, 170, 89, .26) 52%, rgba(253, 170, 89, .14) 56%, transparent 72%); background-size: 260% 100%; background-position: 120% 0; transition: background-position 1.1s ease; pointer-events: none }
.tile-hit:not([disabled]):hover { transform: translateY(-4px); border-color: rgba(253, 170, 89, .75); box-shadow: 0 18px 44px rgba(0, 0, 0, .5), 0 0 30px rgba(253, 170, 89, .12), inset 0 1px 0 rgba(255, 255, 255, .1) }
.tile-hit:not([disabled]):hover::after { background-position: -40% 0 }
.tile-hit[disabled] { cursor: default; opacity: .55 }
.tile-idx { color: var(--acc-t); font-size: .8rem; letter-spacing: .12em }
.tile-body { display: flex; flex-direction: column; gap: .35rem; min-width: 0 }
.tile-speaker { font-size: clamp(1.15rem, 1.7vw, 1.5rem); line-height: 1.08; color: #fff8ee }
.tile-feat .tile-speaker { font-size: clamp(1.6rem, 2.6vw, 2.2rem) }
.tile-title { font-size: .88rem; color: var(--mut); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.tile-feat .tile-title { -webkit-line-clamp: 3; font-size: .95rem }
.tile-foot { display: flex; align-items: center; gap: .7rem; flex-wrap: wrap; font-size: .75rem }
.tile-dur { color: var(--mut) }
.tile-vers { color: #ffd9a8; border: 1px solid rgba(253, 170, 89, .4); border-radius: 99px; padding: 2px 9px; font-size: .68rem; letter-spacing: .08em; text-transform: uppercase }
.tile-foot .badge.ok { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.tile-play { position: absolute; right: 1rem; top: 1rem; color: rgba(253, 170, 89, .85); opacity: 0; transform: scale(.7); transition: opacity .3s, transform .3s }
.tile-hit:not([disabled]):hover .tile-play { opacity: 1; transform: scale(1) }
.stage-empty { padding: 2.2rem .5rem; margin: 0; text-transform: none; letter-spacing: .04em; font-size: .95rem }
.stage-note { margin: 1.2rem 0 0; color: var(--mut) }

/* Overlay player (liquid glass panel over the universe) */
.veil { position: fixed; inset: 0; z-index: 400; display: grid; place-items: center; padding: clamp(.8rem, 3vw, 2.5rem); background: rgba(3, 5, 12, .72); backdrop-filter: blur(16px) saturate(1.3); -webkit-backdrop-filter: blur(16px) saturate(1.3); animation: veil-in .3s ease }
@keyframes veil-in { from { opacity: 0 } to { opacity: 1 } }
.panel { width: min(56rem, 100%); max-height: 92vh; overflow-y: auto; border: 1px solid rgba(253, 170, 89, .55); border-radius: var(--r); background: linear-gradient(160deg, rgba(13, 16, 32, .94), rgba(4, 6, 14, .9)); box-shadow: 0 0 0 1px rgba(253, 170, 89, .12), 0 30px 80px rgba(0, 0, 0, .7), 0 0 42px rgba(253, 170, 89, .08); padding: clamp(1.1rem, 3vw, 1.8rem); animation: panel-in .38s cubic-bezier(.2, .9, .3, 1.15) }
@keyframes panel-in { from { opacity: 0; transform: translateY(18px) scale(.97) } to { opacity: 1; transform: none } }
.panel :deep(.vp.portrait .vp-video) { height: min(58vh, 40rem) }
.panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1.1rem }
.panel-id { display: flex; flex-direction: column; gap: .3rem; min-width: 0 }
.panel-speaker { font-size: clamp(1.5rem, 3vw, 2rem); line-height: 1.05; color: #fff8ee }
.panel-title { font-size: .95rem }
.panel-close { flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 50%; border: 1px solid rgba(253, 170, 89, .4); background: rgba(6, 8, 18, .6); color: #ffd9a8; cursor: pointer; transition: all .25s }
.panel-close:hover { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.panel-meta { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-top: 1rem; flex-wrap: wrap }
.panel-caption { margin-top: 1.2rem; border: 1px solid rgba(253, 170, 89, .45); border-left: 3px solid #FDAA59; border-radius: calc(var(--r) / 2); background: rgba(6, 8, 18, .78); padding: 1.1rem 1.2rem }
.caption-text { margin: 0 0 1rem; color: #fdf6ec; font-size: .95rem; line-height: 1.55; white-space: pre-line; max-height: 16rem; overflow-y: auto }
.caption-copy { display: inline-flex; align-items: center; gap: .5rem; padding: 10px 18px; color: #ffd9a8; border-color: rgba(253, 170, 89, .55); min-height: 0 }
.panel-ig { color: #ffd9a8; border-color: rgba(253, 170, 89, .55); padding: 10px 18px; min-height: 0 }
.panel-ig:hover, .caption-copy:hover { background: #FDAA59; border-color: #FDAA59; color: #200f00 }

/* A/B version switch */
.ver-switch { display: flex; gap: .5rem; margin-bottom: .9rem; flex-wrap: wrap }
.ver-btn { padding: 8px 16px; border-radius: 99px; border: 1px solid rgba(253, 170, 89, .4); background: rgba(6, 8, 18, .6); color: var(--mut); font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; transition: all .25s }
.ver-btn:hover { border-color: #FDAA59; color: #ffd9a8 }
.ver-btn.on { background: #FDAA59; border-color: #FDAA59; color: #200f00 }

@media (max-width: 1080px) {
  .bento { grid-template-columns: repeat(3, 1fr) }
}
@media (max-width: 720px) {
  .bento { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 9.5rem; gap: .75rem }
  .tile-feat { grid-column: span 2; grid-row: span 1 }
  .tile-wide { grid-column: span 2 }
  .tile-speaker { font-size: 1.05rem }
  .tile-feat .tile-speaker { font-size: 1.3rem }
  .tile-title { -webkit-line-clamp: 2; font-size: .8rem }
  .panel { max-height: 96vh }
}
</style>

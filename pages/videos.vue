<template>
  <main>
    <VideosUniverse />
    <PageHead :kicker="t('Sessão da Câmara · 10 de dezembro de 2026')" :title="t('Vídeos')" :lede="t('As falas da sessão, um vídeo por speaker. Assista aqui ou baixe o arquivo: entradas novas entram nesta pasta assim que a edição finaliza.')" />

    <section class="folder" :aria-label="t('Pasta de vídeos da sessão')">
      <div class="folder-tab mono">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5L12 8h7.5A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z" /></svg>
        <span>{{ t('Sessão da Câmara') }} · Poços de Caldas · {{ fmtDate(sessionDate) }}</span>
        <span class="folder-count mono">{{ prontos.length }}/{{ videos.length }}</span>
      </div>

      <div class="folder-head mono" aria-hidden="true">
        <span class="fh-name">{{ t('Arquivo') }}</span>
        <span class="fh-dur">{{ t('Duração') }}</span>
        <span class="fh-act">{{ t('Ações') }}</span>
      </div>

      <ul v-if="videos.length" class="folder-list">
        <li v-for="(v, i) in videos" :key="v.id" class="file" :class="{ open: openId === v.id, pending: !v.ok }">
          <button type="button" class="file-row" :aria-expanded="openId === v.id" :disabled="!v.ok" @click="toggle(v)">
            <span class="file-idx mono">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="file-name">
              <span class="file-speaker serif">{{ v.speaker }}</span>
              <span class="file-title muted">{{ v.title }}</span>
            </span>
            <span class="file-dur mono">{{ v.duration || '—' }}</span>
            <span class="file-act">
              <span class="badge" :class="v.ok ? 'ok' : 'warn'">{{ v.ok ? t('Disponível') : t('Em finalização') }}</span>
              <svg v-if="v.ok" class="file-chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </span>
          </button>
          <div v-if="openId === v.id && v.ok" class="file-body">
            <div v-if="v.versions.length > 1" class="ver-switch" role="group" :aria-label="t('Versões do vídeo')">
              <button
                v-for="ver in v.versions"
                :key="ver.key"
                type="button"
                class="ver-btn mono"
                :class="{ on: currentVer(v) === ver.key }"
                :aria-pressed="currentVer(v) === ver.key"
                @click="verSel[v.id] = ver.key"
              >{{ ver.label || t('Versão') + ' ' + ver.key }}</button>
            </div>
            <VideoPlayer :key="v.id + ':' + activeUrl(v)" :src="activeUrl(v)" :label="v.speaker + ' — ' + v.title" />
            <div class="file-meta">
              <span class="mono muted">{{ v.file }}</span>
              <a class="btn lava" :href="v.url" :download="v.file">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16" /></svg>
                {{ t('Baixar vídeo') }}
              </a>
              <a v-if="v.instagram" class="btn line file-ig" :href="v.instagram" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" /></svg>
                {{ t('Ver no Instagram') }}
              </a>
            </div>
            <div v-if="v.caption" class="file-caption">
              <p class="caption-text">{{ v.caption }}</p>
              <button type="button" class="btn line caption-copy" @click="copyCaption(v)">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
                {{ copiedId === v.id ? t('Legenda copiada!') : t('Copiar legenda') }}
              </button>
            </div>
          </div>
        </li>
      </ul>
      <p v-else class="mono muted folder-empty">{{ t('Os cortes estão saindo da edição um a um: cada vídeo aprovado entra nesta pasta automaticamente.') }}</p>

      <p v-if="data.updated_at || data.generated_at" class="mono muted folder-note">{{ t('Atualizado em') }} {{ fmt(data.updated_at || data.generated_at) }}</p>
    </section>
  </main>
</template>

<script setup lang="ts">
// The folder reads the public reels manifest served by the Worker (written as the
// editors finalize each cut). No local manifest: new videos appear on their own.
type ReelVersion = { key?: string; file?: string; label?: string; v?: number | string; uploaded_at?: string }
type Reel = {
  id?: string; speaker?: string; name?: string; title?: string; label?: string
  file?: string; url?: string; src?: string; mp4?: string
  duration?: number | string; duration_s?: number; status?: string
  caption?: string; posted?: boolean; instagram_url?: string
  versions?: ReelVersion[]; active_version?: string
}
type Manifest = { session?: string; date?: string; updated_at?: string; generated_at?: string; reels?: Reel[] }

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

const openId = ref('')
const fmtDur = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const videos = computed(() => (data.value.reels || []).map((r, i) => {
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
}))

// Copy the Instagram caption with one tap; transient "copied" feedback per row.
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
const prontos = computed(() => videos.value.filter((v) => v.ok))

// A/B versions: default is the manifest's active_version; switching only swaps
// the player src (versions[X].file?v=versions[X].v). Selector shows only when
// more than one version exists.
const verSel = ref<Record<string, string>>({})
const currentVer = (v: { id: string; activeVersion: string }) => verSel.value[v.id] || v.activeVersion
const activeUrl = (v: { id: string; url: string; activeVersion: string; versions: { key: string; url: string }[] }) => {
  if (v.versions.length > 1) {
    const sel = v.versions.find((x) => x.key === currentVer(v))
    if (sel) return sel.url
  }
  return v.url
}
watch(prontos, (list) => { if (!openId.value && list.length) openId.value = list[0].id }, { immediate: true })
const toggle = (v: { id: string }) => { openId.value = openId.value === v.id ? '' : v.id }
const fmt = (d?: string) => d ? new Date(d).toLocaleDateString('pt-BR') : t('sem data')
const sessionDate = computed(() => data.value.date || (data.value.session || '').match(/(\d{4}-\d{2}-\d{2})/)?.[1] || '2026-12-10')
const fmtDate = (d?: string) => d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

useHead({ title: 'Vídeos · Observatório do Vulcão' })
</script>

<style scoped>
main { position: relative; z-index: 1; color: #f7f2ea; --hair: rgba(243, 238, 231, .22); --mut: rgba(243, 238, 231, .68); --acc-t: #FDAA59 }
.folder { border: 1px solid rgba(253, 170, 89, .55); border-radius: var(--r); background: linear-gradient(160deg, rgba(13, 16, 32, .86), rgba(4, 6, 14, .82)); backdrop-filter: blur(18px) saturate(1.6); -webkit-backdrop-filter: blur(18px) saturate(1.6); box-shadow: 0 0 0 1px rgba(253, 170, 89, .12), 0 24px 70px rgba(0, 0, 0, .65), 0 0 42px rgba(253, 170, 89, .07), inset 0 1px 0 rgba(255, 255, 255, .1); overflow: hidden; margin-bottom: clamp(2rem, 5vw, 4rem) }
.folder-tab { display: flex; align-items: center; gap: .7rem; padding: 1rem 1.5rem; border-bottom: 1px solid rgba(253, 170, 89, .3); color: #ffd9a8; background: rgba(253, 170, 89, .06) }
.folder-count { margin-left: auto; color: var(--acc-t) }
.folder-head { display: grid; grid-template-columns: 1fr 7rem 12rem; gap: 1rem; padding: .9rem 1.5rem; border-bottom: 1px solid var(--hair); color: var(--mut) }
.fh-act { text-align: right }
.folder-list { list-style: none; margin: 0; padding: 0 }
.file + .file { border-top: 1px solid var(--hair) }
.file-row { display: grid; grid-template-columns: 3rem 1fr 7rem 12rem; gap: 1rem; align-items: center; width: 100%; padding: 1.4rem 1.5rem; background: none; border: 0; color: inherit; text-align: left; cursor: pointer; font: inherit }
.file-row:not([disabled]):hover { background: rgba(253, 170, 89, .16) }
.file-row[disabled] { cursor: default; opacity: .65 }
.file-idx { color: var(--acc-t) }
.file-name { display: flex; flex-direction: column; gap: .25rem; min-width: 0 }
.file-speaker { font-size: clamp(1.4rem, 2.2vw, 1.9rem); line-height: 1.05; color: #fff8ee }
.file-title { font-size: .95rem }
.file-dur { color: var(--mut) }
.file-act { display: flex; justify-content: flex-end; align-items: center; gap: .8rem }
.file-chev { transition: transform .3s }
.file.open .file-chev { transform: rotate(180deg) }
.file.open > .file-row { background: rgba(253, 170, 89, .08); box-shadow: inset 3px 0 0 #FDAA59 }
.file-act .badge.ok { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.file-body { padding: 0 1.5rem 1.6rem calc(1.5rem + 3rem + 1rem) }
.file-meta { display: flex; align-items: center; justify-content: space-between; gap: 1rem; max-width: 56rem; margin-top: 1rem; flex-wrap: wrap }
.file-caption { max-width: 56rem; margin-top: 1.2rem; border: 1px solid rgba(253, 170, 89, .45); border-left: 3px solid #FDAA59; border-radius: calc(var(--r) / 2); background: rgba(6, 8, 18, .78); padding: 1.1rem 1.2rem }
.caption-text { margin: 0 0 1rem; color: #fdf6ec; font-size: .95rem; line-height: 1.55; white-space: pre-line; max-height: 16rem; overflow-y: auto }
.caption-copy { display: inline-flex; align-items: center; gap: .5rem; padding: 10px 18px; color: #ffd9a8; border-color: rgba(253, 170, 89, .55); min-height: 0 }
.file-ig { color: #ffd9a8; border-color: rgba(253, 170, 89, .55); padding: 10px 18px; min-height: 0 }
.ver-switch { display: flex; gap: .5rem; margin-bottom: .9rem; flex-wrap: wrap }
.ver-btn { padding: 8px 16px; border-radius: 99px; border: 1px solid rgba(253, 170, 89, .4); background: rgba(6, 8, 18, .6); color: var(--mut); font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; transition: all .25s }
.ver-btn:hover { border-color: #FDAA59; color: #ffd9a8 }
.ver-btn.on { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.file-ig:hover { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.caption-copy:hover { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.folder-note { padding: 1rem 1.5rem; border-top: 1px solid var(--hair); margin: 0 }
.folder-empty { padding: 2.2rem 1.5rem; margin: 0; text-transform: none; letter-spacing: .04em; font-size: 0.95rem }
@media (max-width: 720px) {
  .folder-head { display: none }
  .file-row { grid-template-columns: 2rem 1fr auto; }
  .file-dur { display: none }
  .file-body { padding: 0 1rem 1.4rem }
}
</style>

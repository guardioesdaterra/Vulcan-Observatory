<template>
  <main>
    <PageHead :kicker="t('Olho vivo · região do vulcão')" :title="t('Câmeras')"
      :lede="t('Câmeras públicas transmitindo ao vivo agora na região do vulcão, reunidas num lugar só. Clique para assistir: cada câmera abre aqui mesmo, direto da fonte.')" />

    <section class="cams" :aria-label="t('Lista de câmeras ao vivo da região')">
      <article v-for="cam in cams" :key="cam.id" class="cam" :class="{ open: openId === cam.id, off: cam.kind === 'offline' }">
        <button type="button" class="cam-row" :aria-expanded="openId === cam.id" :disabled="cam.kind === 'link' || cam.kind === 'offline'" @click="toggle(cam)">
          <span class="cam-live">
            <span v-if="cam.kind !== 'offline'" class="dot" aria-hidden="true" />
            <span v-else class="dot dot-off" aria-hidden="true" />
            <span class="mono cam-state">{{ cam.kind === 'offline' ? t('Fora do ar') : t('Ao vivo') }}</span>
          </span>
          <span class="cam-name">
            <span class="cam-spot serif">{{ cam.spot }}</span>
            <span class="cam-city muted">{{ cam.city }} · {{ cam.state }} · {{ t('fonte') }}: {{ cam.source }}</span>
          </span>
          <span class="cam-act mono">
            <template v-if="cam.kind === 'hls' || cam.kind === 'iframe'">{{ openId === cam.id ? t('Fechar') : t('Assistir') }}</template>
            <template v-else-if="cam.kind === 'link'">{{ t('Abrir no site') }}</template>
            <template v-else>{{ t('Ver fonte') }}</template>
          </span>
        </button>

        <div v-if="cam.kind === 'link' || cam.kind === 'offline'" class="cam-body cam-body-link">
          <p class="muted cam-note">{{ cam.note }}</p>
          <a class="btn lava" :href="cam.href" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm13 3.5 5-3v9l-5-3" /></svg>
            {{ cam.kind === 'offline' ? t('Abrir página da fonte') : t('Assistir agora') }}
          </a>
        </div>

        <div v-else-if="openId === cam.id" class="cam-body">
          <div class="cam-screen">
            <template v-if="cam.kind === 'iframe'">
              <iframe :src="cam.embed" :title="cam.spot + ' — ' + cam.city" allowfullscreen loading="lazy" referrerpolicy="no-referrer" />
            </template>
            <template v-else>
              <video :ref="(el) => setVideo(cam.id, el)" controls autoplay muted playsinline />
              <div v-if="hlsError[cam.id]" class="cam-fallback">
                <p class="muted">{{ t('Não conseguimos embutir o sinal agora. Dá para assistir direto na fonte:') }}</p>
                <a class="btn line" :href="cam.href" target="_blank" rel="noopener noreferrer">{{ t('Assistir no') }} {{ cam.source }}</a>
              </div>
            </template>
          </div>
          <div class="cam-foot">
            <span class="mono muted">{{ cam.note }}</span>
            <a class="cam-src mono" :href="cam.href" target="_blank" rel="noopener noreferrer">{{ t('Abrir na fonte') }}</a>
          </div>
        </div>
      </article>
    </section>

    <p class="cams-tip mono">
      {{ t('Sabe de uma câmera pública ao vivo na região que faltou aqui?') }}
      <NuxtLink to="/contribuir" class="cams-tip-link">{{ t('Contribua com o observatório') }}</NuxtLink>
    </p>
  </main>
</template>

<script setup lang="ts">
// /cameras gathers the region's public live cameras in one page.
// Why: the observatory documents the volcanic plateau; residents and researchers
// asked for a single place to watch the territory in real time.
// How: each camera is embedded from its own source (nothing is re-hosted):
//   - hls: sources that publish an unsigned HLS playlist (the Pico do Gavião
//     club) play directly; a camera can instead point `endpoint` at a service
//     that returns a fresh signed URL ({ url }) when the source signs its
//     streams. If playback fails the card falls back to the source's link.
//   - iframe: sources that publish an embeddable player (Portal da Cidade) load
//     only after the visitor clicks, so an idle visit costs no video bandwidth.
//   - link: sources without an embeddable player open on their own site.
// The list lives below; adding a camera is data-only.
type Cam = {
  id: string; city: string; state: string; spot: string; source: string
  kind: 'hls' | 'iframe' | 'link' | 'offline'
  embed?: string; endpoint?: string; src?: string; href: string; note: string
}

const cams: Cam[] = [
  // Clima ao Vivo does not allow embedding (CSP frame-ancestors 'none'), so this
  // card links to the source's own player instead of re-hosting its stream.
  {
    id: 'pocos-clima', city: 'Poços de Caldas', state: 'MG',
    spot: 'Centro · Minas Garden Hotel', source: 'Clima ao Vivo',
    kind: 'link',
    href: 'https://www.climaaovivo.com.br/mg/pocos-de-caldas-minas-garden-hotel',
    note: 'Câmera do tempo sobre o centro histórico, 24 horas por dia. Abre no site do Clima ao Vivo.',
  },
  {
    id: 'andradas-mosconi', city: 'Andradas', state: 'MG',
    spot: 'Praça Dr. Alcides Mosconi', source: 'Portal da Cidade',
    kind: 'iframe',
    embed: 'https://video.kingcast.com.br/cam.php?c=portaldacidade&cam=andradas-sorveteria-ponto-frio&k=16328994b35b&embed=1',
    href: 'https://andradas.portaldacidade.com/cameras-ao-vivo/praca-dr-alcides-mosconi-sorveteria-ponto-frio',
    note: 'A praça central de Andradas, porta de entrada do Pico do Gavião.',
  },
  // Pico do Gavião: the club publishes its own unsigned, CORS-open HLS streams,
  // so these play directly even while the club's site (their only index) is down.
  {
    id: 'gaviao-cam2', city: 'Andradas · Águas da Prata', state: 'MG · SP',
    spot: 'Pico do Gavião · Oeste', source: 'Clube de Voo Livre Pico do Gavião',
    kind: 'hls', src: 'https://6836041ea1117.streamlock.net/picodogaviao2/picodogaviao2.stream/playlist.m3u8',
    href: 'https://picodogaviao.esp.br/camera-ao-vivo/',
    note: 'Vista oeste ao vivo da rampa do Pico do Gavião, o mirante mais alto da região do vulcão.',
  },
  {
    id: 'gaviao-cam3', city: 'Andradas · Águas da Prata', state: 'MG · SP',
    spot: 'Pico do Gavião · Sul', source: 'Clube de Voo Livre Pico do Gavião',
    kind: 'hls', src: 'https://6836041ea1117.streamlock.net/picodogaviao3/picodogaviao3.stream/playlist.m3u8',
    href: 'https://picodogaviao.esp.br/camera-ao-vivo/',
    note: 'Vista sul ao vivo da rampa e do deck do Pico do Gavião.',
  },
  {
    id: 'gaviao-cam4', city: 'Andradas · Águas da Prata', state: 'MG · SP',
    spot: 'Pico do Gavião · Cordilheira Andradas', source: 'Clube de Voo Livre Pico do Gavião',
    kind: 'hls', src: 'https://6836041ea1117.streamlock.net/picodogaviao4/picodogaviao4.stream/playlist.m3u8',
    href: 'https://picodogaviao.esp.br/camera-ao-vivo/',
    note: 'Vista ao vivo da cordilheira de Andradas a partir do clube.',
  },
  {
    id: 'gaviao-rampa', city: 'Andradas · Águas da Prata', state: 'MG · SP',
    spot: 'Pico do Gavião · Rampa', source: 'Clube de Voo Livre Pico do Gavião',
    kind: 'hls', src: 'https://6836041ea1117.streamlock.net/picogaviao/picogaviao.stream/playlist.m3u8',
    href: 'https://www.portaldovoo.com.br/rampas/andradas-pico-do-gaviao',
    note: 'A câmera compacta da rampa, ao vivo (baixa resolução, mas sempre no ar).',
  },
  // DMAAE Ouro Fino publishes its river/dam cams through its own embeddable
  // player (no frame restrictions); load only on click, like the other iframes.
  {
    id: 'ourofino-eden', city: 'Ouro Fino', state: 'MG',
    spot: 'Ponte do Éden Clube', source: 'DMAAE Ouro Fino',
    kind: 'iframe', embed: 'https://camera.dmaaeof.com.br/rio?autoplay=true&muted=true&controls=true&playsInline=true',
    href: 'https://dmaaeof.com.br/cameras-dmaae/',
    note: 'O rio na altura do Éden Clube, em tempo real: útil nas cheias.',
  },
  {
    id: 'ourofino-gargata', city: 'Ouro Fino', state: 'MG',
    spot: 'Represa do Gargatá', source: 'DMAAE Ouro Fino',
    kind: 'iframe', embed: 'https://camera.dmaaeof.com.br/gargata?autoplay=true&muted=true&controls=true&playsInline=true',
    href: 'https://dmaaeof.com.br/cameras-dmaae/',
    note: 'A represa do Gargatá ao vivo, com o nível da água visível.',
  },
  {
    id: 'ourofino-pontilhao', city: 'Ouro Fino', state: 'MG',
    spot: 'Pontilhão', source: 'DMAAE Ouro Fino',
    kind: 'iframe', embed: 'https://camera.dmaaeof.com.br/pontilhao?autoplay=true&muted=true&controls=true&playsInline=true',
    href: 'https://dmaaeof.com.br/cameras-dmaae/',
    note: 'O viaduto do Pontilhão ao vivo, 24 horas.',
  },
  // CSMVL (São Sebastião da Bela Vista) publishes unsigned, CORS-open HLS for
  // its ramp cams via Portal do Voo; cam1 is offline today.
  {
    id: 'csmvl-cam2', city: 'São Sebastião da Bela Vista', state: 'MG',
    spot: 'Rampa CSMVL · Câmera 2', source: 'Clube Sul Mineiro de Voo Livre',
    kind: 'hls', src: 'https://csmvl.mywire.org/hls/cam2/live.m3u8',
    href: 'https://www.portaldovoo.com.br/rampas/sao-sebastiao-da-bela-vista-csmvl',
    note: 'Câmera ao vivo da rampa de voo livre da CSMVL, no anel de serras do vulcão.',
  },
  {
    id: 'csmvl-cam3', city: 'São Sebastião da Bela Vista', state: 'MG',
    spot: 'Rampa CSMVL · Câmera 3', source: 'Clube Sul Mineiro de Voo Livre',
    kind: 'hls', src: 'https://csmvl.mywire.org/hls/cam3/live.m3u8',
    href: 'https://www.portaldovoo.com.br/rampas/sao-sebastiao-da-bela-vista-csmvl',
    note: 'Segundo ângulo ao vivo da rampa da CSMVL.',
  },
  {
    id: 'epr-rodovias', city: 'Rodovias do entorno', state: 'MG',
    spot: 'BR-459 · MG-290 · MG-455', source: 'EPR Sul de Minas',
    kind: 'link',
    href: 'https://eprsuldeminas.com.br/condicoes-da-via/',
    note: 'Doze câmeras da concessionária nas rodovias da região, atualizadas a cada poucos minutos. Abrem no site da EPR.',
  },
  {
    id: 'dmae-pocos', city: 'Poços de Caldas', state: 'MG',
    spot: 'Rua São Paulo · Centro', source: 'DMAE Poços de Caldas',
    kind: 'offline',
    href: 'https://dmaepc.mg.gov.br/nossas-cameras/',
    note: 'Duas câmeras do DMAE no centro. O sinal está temporariamente suspenso pela fonte; volta a aparecer aqui assim que for restabelecido.',
  },
]

const { t } = useLocale()
usePageTitle('Câmeras', 'Cameras')
const openId = ref('')
const hlsError = reactive<Record<string, boolean>>({})
const videos: Record<string, HTMLVideoElement | null> = {}
let hls: any = null
let hlsLib: any = null
let refreshTimer: ReturnType<typeof setTimeout> | null = null

const setVideo = (id: string, el: Element | any) => { videos[id] = el as HTMLVideoElement | null }

async function toggle(cam: Cam) {
  if (openId.value === cam.id) { close(); return }
  close()
  openId.value = cam.id
  if (cam.kind === 'hls') {
    await nextTick()
    startHls(cam)
  }
}

function close() {
  if (refreshTimer) { clearTimeout(refreshTimer); refreshTimer = null }
  if (hls) { try { hls.destroy() } catch {} hls = null }
  openId.value = ''
}

onBeforeUnmount(close)

async function freshUrl(cam: Cam): Promise<string> {
  const res = await fetch(cam.endpoint!, { headers: { accept: 'application/json' } })
  if (!res.ok) throw new Error('endpoint ' + res.status)
  const data = await res.json()
  if (!data || typeof data.url !== 'string' || !data.url.startsWith('https://')) throw new Error('bad_payload')
  return data.url
}

async function loadHlsLib() {
  if (hlsLib) return hlsLib
  await new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js'
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('hls_cdn'))
    document.head.appendChild(s)
  })
  hlsLib = (window as any).Hls
  return hlsLib
}

async function startHls(cam: Cam) {
  const video = videos[cam.id]
  if (!video) return
  hlsError[cam.id] = false
  let url: string
  // Direct-source cameras carry an unsigned playlist and need no endpoint round-trip.
  if (cam.src) { url = cam.src }
  else { try { url = await freshUrl(cam) } catch { hlsError[cam.id] = true; return } }

  const armRefresh = () => {
    if (!cam.endpoint) return // unsigned direct sources never expire
    if (refreshTimer) clearTimeout(refreshTimer)
    // The signed URL the source issues expires after a few minutes; swap in a
    // fresh one before that so the live stream never stalls mid-watch.
    refreshTimer = setTimeout(async () => {
      if (openId.value !== cam.id) return
      try {
        const next = await freshUrl(cam)
        if (hls) { hls.loadSource(next); hls.startLoad(-1) }
        else if (video) { video.src = next; video.play().catch(() => {}) }
        armRefresh()
      } catch { /* keep the current URL; the error handler below recovers */ }
    }, 210_000)
  }

  // hls.js first: several Chromium builds answer "maybe" to canPlayType(HLS)
  // but cannot actually play it, and then the video stalls silently. Native HLS
  // stays as the fallback for browsers without MSE (iOS Safari).
  let Hls: any = null
  try { Hls = await loadHlsLib() } catch { Hls = null }
  if (Hls?.isSupported()) {
    hls = new Hls({ liveSyncDurationCount: 3, enableWorker: true })
    hls.on(Hls.Events.ERROR, async (_e: unknown, data: any) => {
      if (!data?.fatal) return
      if (!cam.endpoint) { hlsError[cam.id] = true; return }
      try {
        const next = await freshUrl(cam)
        hls.loadSource(next)
        hls.startLoad(-1)
      } catch { hlsError[cam.id] = true }
    })
    hls.loadSource(url)
    hls.attachMedia(video)
    video.play().catch(() => {})
    armRefresh()
    return
  }
  if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = url
    video.play().catch(() => {})
    armRefresh()
    return
  }
  hlsError[cam.id] = true
}
</script>

<style scoped>
main { position: relative; z-index: 1; color: var(--ink) }
.cams { display: grid; gap: 1.4rem; margin-bottom: clamp(2rem, 5vw, 4rem) }
.cam { color: #f7f2ea; --hair: rgba(243, 238, 231, .22); --mut: rgba(243, 238, 231, .68); --acc-t: #FDAA59; border: 1px solid rgba(253, 170, 89, .55); border-radius: var(--r); background: linear-gradient(160deg, rgba(13, 16, 32, .86), rgba(4, 6, 14, .82)); backdrop-filter: blur(18px) saturate(1.6); -webkit-backdrop-filter: blur(18px) saturate(1.6); box-shadow: 0 0 0 1px rgba(253, 170, 89, .12), 0 24px 70px rgba(0, 0, 0, .65), 0 0 42px rgba(253, 170, 89, .07), inset 0 1px 0 rgba(255, 255, 255, .1); overflow: hidden }
.cam.off { border-color: var(--hair) }
.cam-row { display: grid; grid-template-columns: 7.5rem 1fr auto; gap: 1rem; align-items: center; width: 100%; padding: 1.4rem 1.5rem; background: none; border: 0; color: inherit; text-align: left; cursor: pointer; font: inherit }
.cam-row:not([disabled]):hover { background: rgba(253, 170, 89, .16) }
.cam-row[disabled] { cursor: pointer }
.cam.off .cam-row { opacity: .8 }
.cam-live { display: inline-flex; align-items: center; gap: .5rem }
.dot { width: .6rem; height: .6rem; border-radius: 50%; background: #ff3b2f; box-shadow: 0 0 10px rgba(255, 59, 47, .9); animation: pulse 1.6s infinite }
.dot-off { background: var(--mut); box-shadow: none; animation: none }
.cam-state { color: var(--acc-t) }
.cam.off .cam-state { color: var(--mut) }
.cam-name { display: flex; flex-direction: column; gap: .25rem; min-width: 0 }
.cam-spot { font-size: clamp(1.3rem, 2.1vw, 1.8rem); line-height: 1.05; color: #fff8ee }
.cam-city { font-size: .95rem }
.cam-act { color: var(--acc-t); white-space: nowrap }
.cam.open > .cam-row { background: rgba(253, 170, 89, .08); box-shadow: inset 3px 0 0 #FDAA59 }
.cam-body { padding: 0 1.5rem 1.6rem calc(1.5rem + 7.5rem + 1rem) }
.cam-body-link { display: flex; flex-direction: column; gap: 1.1rem; align-items: flex-start }
.cam-note { margin: 0; max-width: 46rem; font-size: .95rem; line-height: 1.55 }
.cam-screen { position: relative; aspect-ratio: 16 / 9; border-radius: calc(var(--r) / 2); overflow: hidden; background: #000; border: 1px solid var(--hair); max-width: 60rem }
.cam-screen iframe, .cam-screen video { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; object-fit: contain; background: #000 }
.cam-fallback { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; padding: 1.5rem; text-align: center; background: rgba(4, 6, 14, .92) }
.cam-fallback .btn { color: #ffd9a8; border-color: rgba(253, 170, 89, .55) }
.cam-fallback .btn:hover { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.cam-foot { display: flex; align-items: center; justify-content: space-between; gap: 1rem; max-width: 60rem; margin-top: 1rem; flex-wrap: wrap }
.cam-src { color: #ffd9a8; text-decoration: underline; text-underline-offset: .2em }
.cams-tip { color: var(--mut); text-align: center; margin: 0 0 clamp(3rem, 7vw, 5rem); text-transform: none; letter-spacing: .04em }
/* Link de 40 px de altura ficava 4 px abaixo do padrão de 44 px do site. Padding com margem
   negativa dá os 44 px de alvo sem mudar a linha em que o link está (display:inline-flex
   empurrava o bloco inteiro em 24 px). */
.cams-tip-link { padding: 12px 0; margin: -12px 0; color: var(--acc-t); text-decoration: underline; text-underline-offset: .2em }
@keyframes pulse { 0%, 100% { opacity: 1 } 50% { opacity: .35 } }
@media (max-width: 720px) {
  .cam-row { grid-template-columns: 1fr auto; }
  .cam-live { grid-column: 1 / -1 }
  .cam-body { padding: 0 1rem 1.4rem }
}
</style>

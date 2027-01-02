<template>
  <main class="subtitle-page">
    <SubtitleEditor :locale="uiLocale" :transcribe="transcribe" :embedded="embedded" :initial="initial" :source="source" :apply="apply" :apply-label="applyLabel" />
    <nav v-if="!embedded" class="subtitle-return" :aria-label="l('Outras ferramentas','Other tools')"><NuxtLink to="/ferramentas/editor/#video">{{ l('Abrir Corta! para criar reels','Open Corta! to create reels') }} ↗</NuxtLink></nav>
  </main>
</template>
<script setup lang="ts">
useHead({ script: [{ src: '/agent/vulcao-agent.js' }, { src: '/agent/adapters/legendas.js' }] })

import SubtitleEditor from '../../components/corta/SubtitleEditor.vue'
import { loadCortaAssets } from '../../utils/corta/load-corta'
import type { Cue, TranscribeFile } from '../../utils/corta/subtitle-types'
definePageMeta({ dedicatedContribution: true })
const route = useRoute()
const { locale } = useLocale()
// Embutido, a moldura manda no idioma: o Estúdio de filmes e o Corta são em
// português, então o padrão é pt (?lang=en só se um hospedeiro pedir inglês).
const embedded = computed(() => route.query.embed === '1')
const uiLocale = computed<string>(() => (embedded.value ? (route.query.lang === 'en' ? 'en' : 'pt') : locale.value))
const l = (pt: string, en: string) => (uiLocale.value === 'en' ? en : pt)
const base = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/') + 'ferramentas/reels/'
// Modo embutido: aberto pelo Corta numa moldura, com as falas do reel e o botão
// "Aplicar aos reels" devolvendo o resultado por postMessage para o app do Corta.
const initial = ref<Omit<Cue, 'id'>[]>([])
// Quem embute pode renomear o botão de aplicar (no Estúdio de filmes: guardar as falas).
const applyLabel = computed(() => (typeof route.query.rotulo === 'string' ? route.query.rotulo : undefined))
// O Corta manda o vídeo aberto (File) por postMessage; aqui vira o `source` do editor.
const source = ref<{ file: File; url: string; duration: number } | null>(null)
const apply = (cues: Cue[], style?: { captionStyle: string; captionAnimation: string }) => {
  window.parent?.postMessage({ tipo: 'vo-legendas', cues: cues.map(({ id, ...c }) => c), ...(style ? { captionStyle: style.captionStyle, captionAnimation: style.captionAnimation } : {}) }, location.origin)
  return true
}
let onMessage: ((event: MessageEvent) => void) | null = null
onMounted(() => {
  if (!embedded.value) return
  onMessage = (event: MessageEvent) => {
    if (event.origin !== location.origin) return
    const data = event.data || {}
    if (data.tipo === 'vo-legendas-iniciais' && Array.isArray(data.cues)) initial.value = data.cues
    if (data.tipo === 'vo-legendas-midia' && data.file instanceof File) {
      if (source.value) URL.revokeObjectURL(source.value.url)
      source.value = { file: data.file, url: URL.createObjectURL(data.file), duration: Number(data.duration) || 0 }
    }
  }
  window.addEventListener('message', onMessage)
  // handshake: o Corta responde com as falas do reel depois deste aviso
  window.parent?.postMessage({ tipo: 'vo-legendas-pronto' }, location.origin)
})
onBeforeUnmount(() => { if (onMessage) window.removeEventListener('message', onMessage); if (source.value) URL.revokeObjectURL(source.value.url) })
// A transcrição vem do app do Corta (mesmo Whisper). Se o build do Corta ainda não
// publicar studio-entry.json, a página continua funcionando sem transcrever.
const transcribe: TranscribeFile = async (file, opts) => {
  try {
    const assets = await loadCortaAssets(base)
    return await assets.transcribeFile(file, opts)
  } catch (error) {
    console.warn('Transcrição indisponível:', error)
    throw Error('A transcrição automática não está disponível nesta versão. Abra um SRT/VTT ou escreva as falas.')
  }
}
useHead(() => ({ title: l('Estúdio de legendas | Observatório do Vulcão', 'Subtitle studio | Volcano Observatory'), meta: [{ name: 'description', content: l('Edite e sincronize legendas com vídeo e onda de áudio, sem enviar arquivos.', 'Edit and sync subtitles with video and an audio waveform without uploading files.') }], link: [{ rel: 'canonical', href: 'https://vulcao.org/ferramentas/legendas/' }] }))
</script>
<style scoped>
/* `main:not(.home):not(.mapa)` do site (assets/css/main.css) tem a mesma
   especificidade de `.subtitle-page[data-v]` e zerava o padding: o cabeçalho do
   Estúdio ficava atrás do header fixo do site. `body main.subtitle-page` ganha. */
body main.subtitle-page{max-width:none;min-height:calc(100dvh - 40px);padding:82px clamp(8px,2.5vw,38px) 14px;background:#000}
body main.subtitle-page:has(.sub-embedded){padding:0;min-height:100dvh}
.subtitle-return{max-width:1680px;margin:9px auto 0;text-align:right;font-size:12px}.subtitle-return a{color:#ecac82}
@media(max-width:700px){body main.subtitle-page{padding-top:69px}}
</style>
<style>
/* O dock flutuante do site (nav.vdock + canvas + dica) fica por cima do editor
   em tela cheia e cobre conteúdo, principalmente no celular. A navegação continua
   no cabeçalho do site. */
body:has(main.subtitle-page) .vdock,
body:has(main.subtitle-page) .vdock-cv,
body:has(main.subtitle-page) .vdock-tip,
body:has(main.subtitle-page) .vdock-veil { display: none !important }
</style>

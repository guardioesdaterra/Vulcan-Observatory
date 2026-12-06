<template>
  <Teleport to="body">
    <div v-if="open" class="cm" @mousedown.self="hide">
      <div ref="box" class="cm-box" role="dialog" aria-modal="true" :aria-labelledby="'cm-t'" tabindex="-1" @keydown="onKey">
        <header class="cm-h">
          <h2 id="cm-t" class="display">{{ photo ? t('Enviar uma foto de espécie') : t('Sugerir um lugar, coletivo ou ponto') }}</h2>
          <button ref="closeBtn" type="button" class="cm-x" :aria-label="t('Fechar')" @click="hide">×</button>
        </header>
        <p class="mono small cm-l">{{ t('Qualquer pessoa pode enviar. Um administrador revisa antes de aparecer no site e no mapa.') }}</p>
        <ContributeForm :preset="preset" class="bare" />
        <NuxtLink class="mono small cm-p" :to="{ path: '/contribuir', query: preset }" @click="hide">{{ t('Abrir em página própria') }}</NuxtLink>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const { t } = useLocale()
const { open, preset, hide } = useContributeModal()
const photo = computed(() => preset.value.tipo === 'foto' && !!preset.value.especie)
const box = ref<HTMLElement>(), closeBtn = ref<HTMLElement>()
let opener: HTMLElement | null = null
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])'
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { e.stopPropagation(); hide(); return }
  if (e.key !== 'Tab' || !box.value) return
  const els = [...box.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
  if (!els.length) return
  const first = els[0], last = els[els.length - 1]
  if (e.shiftKey && (document.activeElement === first || document.activeElement === box.value)) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}
watch(open, async (v) => {
  if (!import.meta.client) return
  const { $lenis: lenis } = useNuxtApp() as any
  if (v) {
    opener = document.activeElement as HTMLElement
    document.documentElement.classList.add('cm-lock'); lenis?.stop?.()
    await nextTick(); closeBtn.value?.focus()
  } else {
    document.documentElement.classList.remove('cm-lock'); lenis?.start?.()
    opener?.focus?.(); opener = null
  }
})
onBeforeUnmount(() => { if (import.meta.client) document.documentElement.classList.remove('cm-lock') })
// ?contribuir=1&tipo=foto&especie=... on any page opens the overlay with those args
onNuxtReady(() => {
  const q = useRoute().query
  if (q.contribuir !== undefined) { const p: Record<string, string> = {}; for (const [k, v] of Object.entries(q)) if (k !== 'contribuir' && typeof v === 'string') p[k] = v; useContributeModal().show(p) }
})
</script>

<style>
.cm-lock, .cm-lock body { overflow: hidden }
.cm { position: fixed; inset: 0; z-index: 1000; background: rgba(8,7,6,.72); display: flex; align-items: center; justify-content: center; padding: 1rem; overscroll-behavior: contain }
.cm-box { width: min(100%, 640px); max-height: calc(100dvh - 2rem); overflow-y: auto; overscroll-behavior: contain; background: var(--surface); color: var(--ink); border: 2px solid var(--edge); box-shadow: 6px 6px 0 var(--shadow); padding: 1.2rem 1.2rem 1.4rem; outline: none }
.cm-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem }
.cm-h h2 { margin: 0; font-size: clamp(1.3rem, 4.5vw, 1.8rem); font-weight: 400; line-height: 1.15 }
.cm-x { flex: none; width: 44px; height: 44px; border: 1px solid currentColor; border-radius: 50%; background: none; color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer }
.cm-x:hover, .cm-x:focus-visible { background: #d03608; border-color: #d03608; color: #fff }
.cm-l { opacity: .8; margin: .6rem 0 1rem } .cm-p { display: inline-block; margin-top: 1rem; color: inherit; min-height: 44px; line-height: 44px }
@media (max-width: 560px) { .cm { padding: 0; align-items: flex-end } .cm-box { width: 100%; max-height: 94dvh; border-width: 2px 0 0 } }
</style>

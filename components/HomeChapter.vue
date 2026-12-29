<template>
  <header class="hch" :class="{ bare: !slots.default }">
    <div class="hch-l">
      <div class="hch-k">
        <b>{{ n }}</b><i aria-hidden="true" /><span>{{ kicker }}</span>
        <em v-if="scene">cena {{ scene }}</em>
      </div>
      <div class="hch-t">
        <slot />
        <blockquote v-if="quote" class="hch-q">
          <i lang="pt">“{{ quote }}”</i>
          <span>{{ t(`Prata Ativa · abertura da cena`) }}</span>
        </blockquote>
        <div v-if="slots.cta" class="hch-a"><slot name="cta" /></div>
      </div>
    </div>
    <div class="hch-r">
      <ChapterTv :clip="clip" :bg="bg" />
      <div class="hch-strip" aria-hidden="true">
        <img v-for="s in stills" :key="s" :src="img(s)" alt="" loading="lazy" decoding="async" />
      </div>
      <p class="hch-cap">{{ t('11 cenas · 45 s cada · som e legendas do próprio filme') }}</p>
    </div>
  </header>
</template>

<script setup lang="ts">
// The chapter head from the approved design: kicker chips, the section's own headline, lead and
// onward link, and the chapter television with a strip of film stills beside it. The quote, when a
// chapter passes one, is a line of the film itself in its own words, never a translation.
// Nothing here replaces an original component and no copy is written for the head.
const props = defineProps<{ n: string; kicker: string; clip: string; bg: string; quote?: string }>()
const { t } = useLocale()
const img = useImg()
const slots = useSlots()
const scene = computed(() => (props.clip.match(/(\d+)/)?.[1] || '').padStart(2, '0'))
const stills = computed(() => {
  const base = Number(scene.value) || 1
  return [0, 1, 2].map((k) => 'sc-' + String(((base - 1 + k) % 11) + 1).padStart(2, '0'))
})
</script>

<style scoped>
.hch { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap: clamp(1.5rem, 4vw, 3.5rem); align-items: center; margin-bottom: clamp(1.5rem, 3vw, 2.5rem) }
.hch-l { position: relative; padding: .2rem 0 }
/* A soft darkening behind the words, so the film underneath never fights the text. */
.hch-l::before { content: ''; position: absolute; inset: -12% -18% -12% -14%; z-index: -1; pointer-events: none; background: radial-gradient(120% 90% at 12% 45%, rgba(6,5,4,.62), rgba(6,5,4,.28) 55%, transparent 78%) }
.hch-k { display: flex; align-items: center; gap: .7rem; flex-wrap: wrap; margin-bottom: 1rem }
.hch-k b { color: var(--acc); font: 700 .7rem/1 var(--sans); letter-spacing: .08em; border: 1px solid var(--acc); border-radius: 99px; padding: .34rem .6rem }
.hch-k i { width: 22px; height: 1px; background: var(--hair); display: inline-block }
.hch-k span { font: 700 .56rem/1 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: var(--mut) }
.hch-k em { font: 600 .5rem/1 var(--sans); font-style: normal; letter-spacing: .16em; text-transform: uppercase; color: var(--mut); border: 1px solid var(--hair); border-radius: 99px; padding: .3rem .5rem }
.hch-t :deep(.display) { font-size: clamp(2.4rem, 5.2vw, 4.4rem); line-height: .94; letter-spacing: -.018em; margin: 0 }
.hch-t :deep(.display .o) { color: var(--acc); font-style: italic }
.hch-t :deep(p) { max-width: 44ch; margin: 1.1rem 0 0; font: 400 clamp(1rem, 1.15vw, 1.1rem)/1.55 var(--sans); color: color-mix(in srgb, var(--fg) 84%, transparent) }
.hch-q { margin: 1.5rem 0 0; padding: 0 0 0 1.05rem; border-left: 2px solid var(--acc); max-width: 46ch }
.hch.bare .hch-q { margin-top: 0 }
.hch.bare .hch-q i { font-size: clamp(1.35rem, 2.2vw, 1.9rem); line-height: 1.3 }
.hch.bare .hch-l::before { background: radial-gradient(120% 90% at 12% 50%, rgba(6,5,4,.5), rgba(6,5,4,.2) 58%, transparent 80%) }
.hch-q i { display: block; font-family: var(--serif, var(--sans)); font-style: italic; font-size: clamp(1rem, 1.35vw, 1.18rem); line-height: 1.45; color: var(--fg, inherit) }
.hch-q span { display: block; margin-top: .55rem; font: 600 .52rem/1.2 var(--sans); letter-spacing: .18em; text-transform: uppercase; color: var(--mut) }
.hch-a { margin-top: 1.5rem }
.hch-a :deep(.hch-cta) { display: inline-flex; align-items: center; gap: .55rem; padding: .72rem 1.15rem; border: 1px solid var(--hair); border-radius: 99px; font: 700 .56rem/1 var(--sans); letter-spacing: .18em; text-transform: uppercase; color: var(--fg, inherit); text-decoration: none; transition: border-color .2s, color .2s }
.hch-a :deep(.hch-cta:hover), .hch-a :deep(.hch-cta:focus-visible) { border-color: var(--acc); color: var(--acc) }
.hch-a :deep(.hch-cta:focus-visible) { outline: 2px solid var(--acc); outline-offset: 3px }
.hch-r { display: flex; flex-direction: column; align-items: flex-end; gap: .7rem }
.hch-r :deep(.ctv) { position: relative; width: 100%; max-width: 360px; margin: 0 }
.hch-r :deep(.ctv-cap) { display: none }
/* The controls ride at the top of the case here: the floating dock sits over the bottom of the
   screen, and the play button and the film link must never end up underneath it. */
.hch-r :deep(.ctv-case) { display: flex; flex-direction: column }
.hch-r :deep(.ctv-top) { order: 0 }
.hch-r :deep(.ctv-ctl) { order: 1; padding: 4px 4px 9px }
.hch-r :deep(.ctv-scr) { order: 2 }
.hch-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; max-width: 360px }
.hch-strip img { width: 100%; aspect-ratio: 16/10; object-fit: cover; border-radius: 10px; border: 1px solid var(--hair); filter: saturate(.9) contrast(1.05) }
.hch-cap { max-width: 360px; margin: 0; font: 600 .5rem/1.3 var(--sans); letter-spacing: .13em; text-transform: uppercase; color: var(--mut) }
@media (max-width: 900px) {
  .hch { grid-template-columns: 1fr; gap: 1.2rem }
  .hch-r { order: 2 }
  .hch-t :deep(.display) { font-size: clamp(2.1rem, 9vw, 3rem) }
  .hch-strip img { border-radius: 8px }
  .hch-strip { margin-bottom: .4rem }
  .hch-cap { display: none }
  .hch-q { margin-top: 1.2rem }
  .hch-l::before { inset: -8% -10% }
}
</style>

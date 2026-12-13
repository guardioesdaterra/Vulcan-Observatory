<template>
  <main class="lg">
    <PageHead :kicker="d.kicker" :title="d.title" :lede="d.lede" />
    <p class="mono lg-u">{{ d.updated }}</p>
    <section v-for="(s, i) in d.secs" :key="s.h" class="lg-s" :aria-labelledby="'lg' + i">
      <p class="mono lg-n"><b>{{ String(i + 1).padStart(2, '0') }}</b><i /></p>
      <h2 :id="'lg' + i" class="display">{{ s.h }}</h2>
      <p v-for="x in s.p" :key="x" class="lg-p">{{ x }}</p>
    </section>
    <p class="mono lg-u"><NuxtLink :to="other.to">{{ other.l }}</NuxtLink> · <NuxtLink to="/soberania">{{ t('Soberania') }}</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
import type { LegalSet } from '~/content/legal'
const props = defineProps<{ set: LegalSet; other: { to: string; l: { pt: string; en: string } } }>()
const { locale, t } = useLocale()
const d = computed(() => props.set[locale.value])
const other = computed(() => ({ to: props.other.to, l: props.other.l[locale.value] }))
</script>

<style scoped>
.lg-u { margin:2rem 0 0; color:var(--mut) }
.lg-s { max-width:760px; margin:clamp(2rem, 6vw, 3.6rem) 0 }
.lg-n { display:flex; gap:1rem; align-items:center; margin:0 0 .8rem } .lg-n b { color:var(--acc-t); font-weight:500 } .lg-n i { width:3rem; height:1px; background:currentColor; opacity:.4 }
.lg-s h2 { font-size:clamp(1.8rem, 4.6vw, 3rem); line-height:1; margin:0 0 1rem; font-weight:400 }
.lg-p { line-height:1.65; margin:0 0 .9rem; max-width:64ch }
</style>
